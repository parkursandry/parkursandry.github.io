// Rebase offline changes onto the latest revision when another device has trained.
export function rebase(base, local, remote, key='') {
    if (JSON.stringify(base)===JSON.stringify(local)) return structuredClone(remote);
    if (typeof local==='number' && typeof base==='number') {
        const sum=(remote ?? base)+local-base;
        const bounded=['fitness','trust','skill','precision','courage','hunger','thirst','grooming','hooves'].includes(key);
        return Math.max(0,bounded?Math.min(100,sum):sum);
    }
    if (Array.isArray(local)) {
        if(key==='medals') return [...new Set([...(remote||[]),...local])];
        const id=item=>item.id || [item.at,item.horse,item.course].join('/');
        const seen=new Set(base.map(id));
        const rows=new Map((remote||[]).map(item=>[id(item),item]));
        for(const item of local) if(!seen.has(id(item)))rows.set(id(item),item);
        return [...rows.values()].sort((a,b)=>a.at-b.at).slice(key==='history'?-20:-6);
    }
    if(local && typeof local==='object') {
        const result={...remote};
        for(const k of Object.keys(local)) result[k]=rebase(base?.[k],local[k],remote?.[k]??base?.[k]??local[k],k);
        return result;
    }
    return local;
}

export function stableStore({name,initial,normalize,api,onChange,onStatus}) {
    const key='parkur-stable-v3/'+(name?'player/'+name:'guest');
    const fresh=()=>structuredClone(initial);
    let cached;
    try {cached=JSON.parse(localStorage.getItem(key));} catch {}
    let base=normalize(cached?.base || initial),revision=cached?.revision||0;
    let state=normalize(cached?.state || initial),pending=cached?.pending||null;
    let busy=false,closed=false,timer;
    const persist=()=>{try{localStorage.setItem(key,JSON.stringify({base,state,revision,pending}));}catch{onStatus('Brak miejsca na zapis na tym urządzeniu.');}};
    function save(){persist();if(name){clearTimeout(timer);timer=setTimeout(sync,300);}}
    async function sync(){
        if(!name||busy||closed)return;
        busy=true;
        try {
            let reply;
            do {
                if(!pending && JSON.stringify(state)!==JSON.stringify(base)){
                    pending={operation:crypto.randomUUID(),revision,state:structuredClone(state)};
                    persist();
                }
                const sent=pending;
                reply=await api('/stable',sent || undefined);
                if(closed)return;
                const server=normalize(reply.state||fresh());
                const local=rebase(sent && !reply.conflict ? sent.state : base,state,server);
                base=server;state=local;revision=reply.revision;pending=null;persist();
                onChange();
            }while(!closed && JSON.stringify(state)!==JSON.stringify(base));
            onStatus('Stajnia zapisana na profilu '+name+'.');
        }catch{onStatus('Zapis na tym urządzeniu. Synchronizacja po odzyskaniu połączenia.');}
        finally{busy=false;}
    }
    return {get state(){return state;},get revision(){return revision;},save,sync,close(){closed=true;clearTimeout(timer);}};
}
