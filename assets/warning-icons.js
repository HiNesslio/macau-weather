// Original warning icons are served directly by the new DSMG official CDN.
// The warning meanings tables (typhoon-info, rainstorm-info, stormsurge-info,
// tsunami-info, thunderstorm-info, monsoon-info, temperature-info) identify
// these exact assets. Previously bundled originals remain a network fallback.
const CDN='https://cdn.dsmg.gov.mo';
const page=name=>CDN+'/uploads/media/page/'+name;
const temp=name=>CDN+'/uploads/backend/20260109/'+name;
export const WARNING_ICONS=Object.freeze(Object.fromEntries([
 ...[['一號風球','1'],['三號風球','3'],['八號東北風球','8ne'],['八號西北風球','8nw'],['八號東南風球','8se'],['八號西南風球','8sw'],['九號風球','9'],['十號風球','10']].map(([title,id])=>[title,{url:page('dt'+id+'.gif'),path:'/assets/warnings/typhoon-'+id+'.gif'}]),
 ...[['黃','yellow'],['紅','red'],['黑','black']].map(([color,en])=>[color+'色暴雨警告信號',{url:page(en+'rain.jpg'),path:'/assets/warnings/rainstorm-'+en+'.jpg'}]),
 ...[['藍','blue'],['黃','yellow'],['橙','orange'],['紅','red'],['黑','black']].map(([color,en])=>[color+'色風暴潮警告',{url:page('ss_'+en+'.jpg')}]),
 ...[['橙','orange'],['紅','red'],['黑','black']].map(([color,en])=>[color+'色海嘯警告信號',{url:page(en+'tsunami.jpg')}]),
 ['雷暴警告',{url:page('thunderstorm.jpg')}],
 ['強烈季候風警告',{url:page('monsoon_signal.gif')}],
 ['降溫提示',{url:CDN+'/assets/icons/tempdrop.png'}],
 ['橙色高溫提示',{url:temp('884fce2a8ccb4791a8b2aba60d5cc150.png')}],
 ['黃色高溫提示',{url:temp('464ac0c1d64b4eedac56e37ab7b7a9fc.png')}],
 ['橙色低溫提示',{url:temp('3fac38da05f24463b48f9b16690adfb9.png')}],
 ['黃色低溫提示',{url:temp('dd247bf53f754755b9afcb8b2b4e3e3d.png')}],
]));
