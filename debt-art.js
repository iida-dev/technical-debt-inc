// Each curse is drawn on its own 12px grid using the office palette.
const palette={k:'#21182d',r:'#db6373',g:'#81bf9c',y:'#eac67a',b:'#6290bb',w:'#eedfcb',s:'#887b94',f:'#a17c5e'}
const patterns={
 spaghetti:['............','..rr..yy....','.rkkr.yy....','.r..r.y..bb.','.r..rry.b..b','..r..ky.b..b','...ryyrbb..b','..yy..rr..b.','.y...bbrrb..','.yyybb..rr..','....b.......','............'],
 duplicate:['............','....kkkkkk..','....kwwwwk..','..kkkkkkwk..','..kwwwwkwk..','kkkkkkwkwk..','kwwwwkwkkk..','kbbrwkwk....','kwbwwkkk....','kbrbwk......','kkkkkk......','............'],
 untested:['............','.kkkkkkkkkk.','.kggsgggggk.','.kgksgggygk.','.kggksggbgk.','.kgbkksgggk.','.kggkgskggk.','.kgykgskggk.','.kgggsggggk.','.kgsgggbggk.','.kkkkkkkkkk.','............'],
 manual:['............','..kkkkkkk...','.kbbwwwbbk..','.kbbkwkbbk..','.kbbkwkbbk..','.kbbwwwbbk..','.kbbbbbbbk..','.kbkkkkkbk..','.kbkwwwkbk..','.kbkwfwkbk..','.kkkkkkkkk..','............'],
 key:['............','..kkkkkkkk..','.kssssssssk.','.ksyyyyyysk.','.ksykkkkysk.','.kyykwwkyyk.','.kyykkkkkyk.','.kykkkykkyk.','.kykkykkkyk.','.kskkkkkysk.','..kkkkkkkk..','............'],
 hardcode:['............','..kkkkkkk...','.ksswssssk..','.kskkkkksk..','.kskrrwksk..','.ksksbwksk..','.kskkkkksk..','.ksswswssk..','.kswsssssk..','..kkkkkkkk..','...ksksk....','............'],
 undocumented:['............','..kkkkkkkk..','..kwwwwkwk..','..kwwwwkkk..','..kwbwbwwk..','..kwwbwwwk..','..kwwwwwwk..','..kwwwwwwk..','..kwwkwwkk..','..kwk.kk....','..kk........','............'],
 legacy:['............','.kkkkkkkkk..','.kfffffffk..','.kfkgkkkfk..','.kfkgkgkfk..','.kfkkkkkfk..','.kfffffyrk..','.kkkkkkkkk..','...kffk.....','..kkkkkkkk..','..kfsfsfkk..','..kkkkkkkk..'],
 local:['............','.kkkkk......','.kbbbk.kkkk.','.kbwbk.kggk.','.kkkkk.kwgk.','...b...kkkk.','...bk....g..','....b...gg..','....b..g....','...kkrrkk...','...k..k.k...','............'],
 blind:['............','...kkk......','..ksssk.....','.kbbbsbk....','.kbbkkbkkk..','.kbkwkbkrk..','.kbbkkbkkk..','..kbbbk.....','...kkk......','....k.......','..kkkkk.....','............'],
 dependency:['............','..kkk.......','.kfyyk......','.kykfk......','.kykfkkkk...','..kkkyffyk..','....kfykyk..','....kfykyk..','.....kkkfk..','.......kk...','............','............']
}
const icons={}
export function debtArt(id){
 if(!icons[id]){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=12
   const context=canvas.getContext('2d')
   patterns[id].forEach((row,y)=>[...row].forEach((color,x)=>{
     if(!palette[color])return
     context.fillStyle=palette[color]
     context.fillRect(x,y,1,1)
   }))
   icons[id]=canvas.toDataURL()
 }
 return icons[id]
}
