importScripts('./political-systems-update.js');
self.onmessage=function(e){try{const {id,json,mode}=e.data;self.postMessage({id,packed:mode==='cloud'?encodeCloudSaveJSON(json):packLocalJSON(json)});}catch(error){self.postMessage({id:e.data.id,error:error.message});}};
