"""Small read-only OmegaPi gateway for RAAKH and native TRON receipt evidence.
No credentials, key storage, signing, index, or database. Loopback only.
"""
import json
import re
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

UPSTREAM = "http://127.0.0.1:4000/main/evm/919193"
TRON_NATIVE = "http://127.0.0.1:8090/wallet/gettransactioninfobyid"
METHODS = frozenset(("eth_chainId", "eth_blockNumber", "eth_getBalance",
    "eth_getTransactionByHash", "eth_getTransactionReceipt",
    "eth_getBlockByNumber", "eth_getBlockByHash", "eth_call", "eth_getCode",
    "eth_getTransactionCount", "eth_gasPrice"))
SLOTS = threading.BoundedSemaphore(4)
MAX_BODY = 8192
MAX_RESPONSE = 4000000
HEX = re.compile(r"^0x[0-9a-fA-F]+$")
ADDRESS = re.compile(r"^0x[0-9a-fA-F]{40}$")
HASH = re.compile(r"^0x[0-9a-fA-F]{64}$")
def block(x):
    return isinstance(x,str) and (x in ("latest","earliest","safe","finalized","pending") or (len(x)<=18 and HEX.fullmatch(x)))
def valid(method,p):
    if not isinstance(p,list):return False
    if method in ("eth_chainId","eth_blockNumber","eth_gasPrice"): return p==[]
    if method in ("eth_getBalance","eth_getCode","eth_getTransactionCount"):
        return len(p)==2 and isinstance(p[0],str) and bool(ADDRESS.fullmatch(p[0])) and bool(block(p[1]))
    if method in ("eth_getTransactionByHash","eth_getTransactionReceipt"):
        return len(p)==1 and isinstance(p[0],str) and bool(HASH.fullmatch(p[0]))
    if method=="eth_getBlockByNumber":return len(p)==2 and bool(block(p[0])) and type(p[1]) is bool
    if method=="eth_getBlockByHash":return len(p)==2 and isinstance(p[0],str) and bool(HASH.fullmatch(p[0])) and type(p[1]) is bool
    if method=="eth_call":
        if len(p)!=2 or not isinstance(p[0],dict) or not block(p[1]): return False
        call=p[0]
        if set(call)-{"to","from","data"} or not isinstance(call.get("to"),str) or not ADDRESS.fullmatch(call["to"]): return False
        if "from" in call and (not isinstance(call["from"],str) or not ADDRESS.fullmatch(call["from"])):return False
        data=call.get("data","0x")
        return isinstance(data,str) and len(data)<=1026 and (data=="0x" or (len(data)%2==0 and bool(HEX.fullmatch(data))))
    return False
def tron_receipt(txid):
    req=urllib.request.Request(TRON_NATIVE,data=json.dumps({"value":txid}).encode(),headers={"Content-Type":"application/json"})
    with urllib.request.urlopen(req,timeout=6) as res: raw=res.read(MAX_RESPONSE+1)
    if len(raw)>MAX_RESPONSE:raise ValueError("native response too large")
    d=json.loads(raw)
    if not isinstance(d,dict) or str(d.get("id","")).lower()!=txid:raise KeyError("transaction receipt unavailable")
    h=d.get("blockNumber");r=d.get("receipt")
    if type(h) is not int or h<0 or not isinstance(r,dict):raise ValueError("malformed native receipt")
    # Protobuf JSON omits scalar default fee=0; only infer zero after valid id/block/receipt.
    fee=d.get("fee",0)
    if type(fee) is not int or fee<0:raise ValueError("malformed native fee")
    breakdown={}
    for k in ("net_fee","energy_fee"):
        val=r.get(k,0)
        if type(val) is not int or val<0:raise ValueError("malformed native fee component")
        breakdown[k+"_sun"]=str(val)
    return {"chain_id":728126428,"transaction_hash":"0x"+txid,"block_height":h,
            "fee_sun":str(fee),"fee_field_present":"fee" in d,"components":breakdown,
            "source":"OmegaPi native TRON transaction-info endpoint","unit":"SUN","decimals":6,
            "observed_at_ms":int(__import__("time").time()*1000)}
class Handler(BaseHTTPRequestHandler):
    server_version = "OmegaPi"
    sys_version = ""
    def send_json(self,status,payload):
        b=json.dumps(payload,separators=(",",":")).encode()
        self.send_response(status);self.send_header("Content-Type","application/json")
        self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b)
    def err(self,code,message,rid=None,http=200):
        self.send_json(http,{"jsonrpc":"2.0","id":rid,"error":{"code":code,"message":message}})
    def do_GET(self):
        if self.path=="/healthz":self.send_json(200,{"service":"omega-pi-readonly","status":"ready","chain_ids":[919193,728126428]});return
        match=re.fullmatch(r"/tron/receipt/(?:0x)?([0-9a-fA-F]{64})",self.path)
        if not match:return self.err(-32600,"POST JSON-RPC or valid TRON receipt path required",http=405)
        if not SLOTS.acquire(blocking=False):return self.err(-32005,"Busy",http=429)
        try:self.send_json(200,tron_receipt(match[1].lower()))
        except KeyError:self.err(-32001,"Native receipt unavailable",http=404)
        except (ValueError,OSError,urllib.error.URLError):self.err(-32000,"Native receipt invalid or unavailable",http=502)
        finally:SLOTS.release()
    def do_POST(self):
        if self.path!="/":return self.err(-32600,"Unknown path",http=404)
        if not SLOTS.acquire(blocking=False):return self.err(-32005,"Busy",http=429)
        rid=None
        try:
            self.connection.settimeout(8)
            n=int(self.headers.get("Content-Length","0"))
            if not 0<n<=MAX_BODY or not self.headers.get("Content-Type","").startswith("application/json"):return self.err(-32600,"Invalid request",http=400)
            d=json.loads(self.rfile.read(n))
            if not isinstance(d,dict) or d.get("jsonrpc")!="2.0" or set(d)-{"jsonrpc","id","method","params"}:return self.err(-32600,"Invalid JSON-RPC")
            rid=d.get("id")
            if type(rid) not in (int,str) or (isinstance(rid,str) and len(rid)>64):return self.err(-32600,"Invalid id")
            m=d.get("method");p=d.get("params",[])
            if not isinstance(m,str) or m not in METHODS:return self.err(-32601,"Read-only method not supported",rid)
            if not valid(m,p):return self.err(-32602,"Invalid or oversized params",rid)
            req=urllib.request.Request(UPSTREAM,data=json.dumps({"jsonrpc":"2.0","id":rid,"method":m,"params":p}).encode(),headers={"Content-Type":"application/json"})
            with urllib.request.urlopen(req,timeout=6) as res: raw=res.read(MAX_RESPONSE+1)
            if len(raw)>MAX_RESPONSE:return self.err(-32005,"RPC result too large",rid)
            result=json.loads(raw)
            if not isinstance(result,dict) or result.get("id")!=rid:return self.err(-32000,"Invalid upstream reply",rid)
            self.send_json(200,result)
        except (ValueError,TypeError,json.JSONDecodeError): self.err(-32600,"Invalid JSON request or response",rid)
        except (OSError,urllib.error.URLError):self.err(-32000,"RAAKH RPC unavailable",rid)
        finally:SLOTS.release()
if __name__=="__main__":
    ThreadingHTTPServer(("127.0.0.1",18673),Handler).serve_forever()
