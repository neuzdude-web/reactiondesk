// ReactionDesk. Public feeds only. No media mirroring and no social credentials.
const HOUR=3600000
const indexes={YouTube:'youtube.com/shorts',Instagram:'instagram.com/reel',Facebook:'facebook.com',Reddit:'reddit.com',LinkedIn:'linkedin.com/posts',TikTok:'tiktok.com'}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const clean=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#(\d{1,6});/g,(_,x)=>String.fromCodePoint(+x)).replace(/\s+/g,' ').trim()
const num=n=>Number(n)||0
const recent=t=>Number.isFinite(t)&&Date.now()-t>=0&&Date.now()-t<24*HOUR
const joke=/\b(lmao|lol|pranks?|hilarious|humou?r|funny|meme[s]?|comedy|jokes?|parody|relatable|standup|skit|oops|fail[s]?|goof\w*|silly|blooper|hysterical|shenanigans|pov|can't stop laughing|laughing|comedic|chaos|punchline|comedian|ridiculous|comics?|comedyclub|standupcomedy)\b|😂|🤣|😭|💀/i
const avoid=/(?:\b(?:death|died|killed|suicide|hitler|police|abuse|murder|gore|pedo|sexual|sex|porn|onlyfans|nudes?|nsfw|fetish|rape|massacre|racist|shooting|breaking|victims?|israel|ukraine|ice agents|israeli|politics|gaza|epstein|republicans?|palestine|putin|trump|biden|maga|wound|fatal|rescue|adopt|injured|donate|tickets|giveaway|casino|stake|crypto|patreon|twitch|promo|dm me|bigdick\w*|bwc|hentai|xxx|naked|nipple|pussy|cock|nsfl|boobs|cum|anal|dick|kink|homicide|violent|slaughter|attack)\b|🔞|onlyfans|fansly|#ad\b|link in bio|buy now|full show|subscribe to|#nsfw|gofundme)/i
function accept(r){
 if(!recent(r.at)||!r.url?.startsWith('https://')||!r.src?.startsWith('https://')||avoid.test(r.title+' '+r.author))return false
 if(r.lang?.length&&!r.lang.some(l=>l.startsWith('en')))return false
 if((r.title.match(/[\p{L}]/gu)||[]).length>12&&(r.title.match(/[a-z]/gi)||[]).length<r.title.match(/[\p{L}]/gu).length*.72)return false
 if(['Trending','Animals','Comedy','Mastodon'].includes(r.tag)&&!joke.test(r.title))return false
 return true
}
// Candidate discovery uses the latest public Shorts. Only exact per-video metadata qualifies.
const sets = {
 "skits": [
  "ryanhdlombard",
  "DanielLaBelle",
  "AmericanHighShorts"
 ],
 "couples": [
  "nickandcarrie",
  "youtwotv",
  "TheBlondeBrewer"
 ],
 "comedy": [
  "thelandofboggs",
  "ChiknNuggit",
  "aljokes"
 ],
 "family": [
  "NickWilkins",
  "PeetMontzingo",
  "TheMcCartys"
 ],
 "games": [
  "DudePerfect",
  "nichlmao",
  "zhong"
 ],
 "jokes": [
  "trevorwallace",
  "TonyStatovci",
  "steveioe"
 ],
 "memes": [
  "SpeedMcQueen",
  "TheManniiShow",
  "JonnyRaZeR"
 ],
 "funny": [
  "FailArmy",
  "afv",
  "comedycentral"
 ],
 "parody": [
  "smoshpit",
  "AlanChikinChow",
  "JaxWritesSongs"
 ]
}
function shortlist(s,search=false){
 const out=[]
 for(const m of s.matchAll(/"entityId":"shorts-shelf-item-([\w-]{11})","accessibilityText":"((?:\\.|[^"\\])*)"/g)){
  const title=JSON.parse('"'+m[2]+'"')
  if(out.some(v=>v.id===m[1]))continue
  out.push({id:m[1],title})
  if(out.length>=(search?36:4))break
 }
 return out.filter(({title})=>/(?:\b\d{3,} thousand|\bmillion|\b[\d.]+M|\b\d{3,}K|[\d,]{7,}) views/i.test(title)&&!avoid.test(title)&&(!search||/\b(?:\d+ (?:hr|hours?|minutes?|mins?) ago)/i.test(title))).slice(0,search?5:2)
}
function metadata(s,id,handle){
 const read=k=>{const m=s.match(new RegExp('"'+k+'":"((?:\\\\.|[^"\\\\])*)"'));return m?JSON.parse('"'+m[1]+'"'):null}
 const at=Date.parse(read('publishDate')),views=Number(read('viewCount')),seconds=Number(read('lengthSeconds'))
 if(!recent(at)||read('videoId')!==id||!Number.isSafeInteger(views)||views<100000||!s.includes('"playableInEmbed":true')||seconds<3||seconds>180)return
 const title=clean(read('title')||'')
 const likes=read('likeCount')
 const row={id:'y'+id,at,views,likes:likes&&/^\d+$/.test(likes)?Number(likes):null,platform:'YouTube',kind:'embed',tag:/\b(pov|when|skit|comedy)\b/i.test(title)?'Sketch':/prank|fail|backfire/i.test(title)?'Fails':'Shorts',title,author:handle,url:'https://www.youtube.com/shorts/'+id,src:'https://www.youtube.com/embed/'+id+'?autoplay=1&mute=1&playsinline=1&loop=1&playlist='+id,poster:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg',seconds}
 if(title&&accept(row))return row
}
const topics={"topic0":"funny","topic1":"comedy","topic2":"funny shorts","topic3":"funny videos","topic4":"funny memes","topic5":"comedy skit","topic6":"prank","topic7":"funny fails","topic8":"funny moments","topic9":"funny family","topic10":"relatable memes","topic11":"funny skits","topic12":"funny christmas","topic13":"funny dogs","topic14":"funny cats","topic15":"funny prank","topic16":"funny animals","topic17":"funny couples","topic18":"ranking funniest","topic19":"funny reactions","topic20":"pov relatable","topic21":"funny dad","topic22":"fails","topic23":"meme","topic24":"try not to laugh","topic25":"american humor","topic26":"stand up comedy","topic27":"couple comedy","topic28":"siblings funny","topic29":"funny baby","topic30":"funny sports","topic31":"awkward moments","topic32":"wholesome funny","topic33":"instant regret","topic34":"funny school","topic35":"unexpected ending","topic36":"funny parenting","topic37":"funny kids","topic38":"funny girlfriend","topic39":"funny work","topic40":"funny friends","topic41":"funny american football","topic42":"funny gym","topic43":"funny pets","topic44":"funny marriage","topic45":"funny fails compilation","topic46":"funny cat memes","topic47":"funny standup","topic48":"bloopers","topic49":"dark humor","topic50":"funny gaming","topic51":"memes shorts","topic52":"laugh challenge","topic53":"dad jokes","topic54":"sibling rivalry","topic55":"football memes","topic56":"dank memes","topic57":"viral comedy","topic58":"funny baby videos","topic59":"pranks shorts"}
async function discover(topic){
 const s=await get('https://www.youtube.com/results?search_query='+topic.replace(/ /g,'+')+'&sp=EgQIAhAJ&hl=en&gl=US','html')
 if(!s.includes('ytInitialData'))throw Error('Unavailable')
 let matches=shortlist(s,true)
 if(!matches.length){
  const alt=await get('https://www.youtube.com/results?search_query='+topic.replace(/ /g,'+')+'&sp=EgIQCQ%3D%3D&hl=en&gl=US','html')
  matches=shortlist(alt,true)
 }
 const results=await Promise.allSettled(matches.map(async ({id})=>{
  const watch=await get('https://www.youtube.com/watch?v='+id,'html')
  const by=watch.match(/"ownerChannelName":"((?:\\.|[^"\\])*)"/)?.[1]
  const author=by?JSON.parse('"'+by+'"'):'YouTube'
  const row=metadata(watch,id,author)
  if(!row||!/[a-z]{3}/i.test(row.title.replace(/#[^\s]+/gu,''))||/[\u0900-\u0dff]|follow me|wait for end|paise|chori|#dance\b|#vlogs?\b|\bpe prank|patatas|\bmagic #viral|##monkeyvideo|how to pulse|#vlog\b/i.test(row.title))return
  if(/(?:\bhindi\b|\bdesi\b|#india\b|#shortsindia|#pakistan|#bangla|#tamil|#indian|#bengali|#bhojpuri|#malayalam|#telugu|#arabic|#kannada|#freefire|#pubg|#roblox|\bmovie explained\b|\bmovie recap\b)/i.test(row.title))return
  row.tag=topic.includes('animal')||topic.includes('cats')||topic.includes('dogs')?'Animals':topic.includes('meme')?'Meme':topic.includes('fail')?'Fails':topic.includes('prank')?'Pranks':row.tag
  if(!joke.test(row.title)&&!/(funny|humor|hilarious|prank|comedy|meme|laugh|skit|bloopers|fails|joke|relatable|roast|comedian|pov)/i.test(row.title+' '+row.author))return
  return row
 }))
 return results.map(r=>r.value).filter(Boolean)
}
async function creator(handle){
 const s=await get('https://www.youtube.com/@'+handle+'/shorts','html')
 if(!s.includes('shorts-shelf-item-'))throw Error('Unavailable')
 const out=[]
 for(const {id} of shortlist(s)){
  const url='https://www.youtube.com/watch?v='+id
  const html=await get(url,'html').catch(()=>get(url,'html')).catch(()=>null)
  if(!html)continue
  const row=metadata(html,id,handle)
  if(row){out.push(row);break}
  const date=Date.parse(html.match(/"publishDate":"([^"]+)"/)?.[1])
  if(date<Date.now()-24*HOUR)break
 }
 return out
}
async function checkSet(handles){
 const results=await Promise.allSettled(handles.map(creator))
 if(results.every(r=>r.status==='rejected'))throw Error('Unavailable')
 return results.flatMap(r=>r.value||[])
}
// Recent public discovery cache. Never expose a result past its upload window.
const recentScan=[
 {
  "id": "yaZxIJiSozXg",
  "at": 1798330988000,
  "views": 1350362,
  "likes": 38516,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "Winter Problems.",
  "author": "ryanhdlombard",
  "url": "https://www.youtube.com/shorts/aZxIJiSozXg",
  "src": "https://www.youtube.com/embed/aZxIJiSozXg?autoplay=1&mute=1&playsinline=1&loop=1&playlist=aZxIJiSozXg",
  "poster": "https://i.ytimg.com/vi/aZxIJiSozXg/hqdefault.jpg",
  "seconds": 9,
  "checked": 1798357551086
 },
 {
  "id": "yFcaHk59O1RY",
  "at": 1798315214000,
  "views": 557654,
  "likes": 20685,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "I'll Just Order Food",
  "author": "thelandofboggs",
  "url": "https://www.youtube.com/shorts/FcaHk59O1RY",
  "src": "https://www.youtube.com/embed/FcaHk59O1RY?autoplay=1&mute=1&playsinline=1&loop=1&playlist=FcaHk59O1RY",
  "poster": "https://i.ytimg.com/vi/FcaHk59O1RY/hqdefault.jpg",
  "seconds": 16,
  "checked": 1798357545553
 },
 {
  "id": "yzfHA8ThaMwI",
  "at": 1798300808000,
  "views": 175856,
  "likes": 13701,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Sketch",
  "title": "when you see a black person doing a non-black person thing #shorts #comedy #funny ￼",
  "author": "aljokes",
  "url": "https://www.youtube.com/shorts/zfHA8ThaMwI",
  "src": "https://www.youtube.com/embed/zfHA8ThaMwI?autoplay=1&mute=1&playsinline=1&loop=1&playlist=zfHA8ThaMwI",
  "poster": "https://i.ytimg.com/vi/zfHA8ThaMwI/hqdefault.jpg",
  "seconds": 46,
  "checked": 1798357545553
 },
 {
  "id": "yNdrrxNLAWgQ",
  "at": 1798304433000,
  "views": 159503,
  "likes": 5208,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "We Are Always Celebrating 😂",
  "author": "DudePerfect",
  "url": "https://www.youtube.com/shorts/NdrrxNLAWgQ",
  "src": "https://www.youtube.com/embed/NdrrxNLAWgQ?autoplay=1&mute=1&playsinline=1&loop=1&playlist=NdrrxNLAWgQ",
  "poster": "https://i.ytimg.com/vi/NdrrxNLAWgQ/hqdefault.jpg",
  "seconds": 11,
  "checked": 1798357551161
 },
 {
  "id": "y35Yturah0m8",
  "at": 1798316181000,
  "views": 117374,
  "likes": 1167,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "Who did best? 😭 @zhong",
  "author": "nichlmao",
  "url": "https://www.youtube.com/shorts/35Yturah0m8",
  "src": "https://www.youtube.com/embed/35Yturah0m8?autoplay=1&mute=1&playsinline=1&loop=1&playlist=35Yturah0m8",
  "poster": "https://i.ytimg.com/vi/35Yturah0m8/hqdefault.jpg",
  "seconds": 34,
  "checked": 1798357551161
 },
 {
  "id": "y4tNnUPp9Ugg",
  "at": 1798301473000,
  "views": 381019,
  "likes": 21699,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Fails",
  "title": "how did this backfire LMAOOO",
  "author": "trevorwallace",
  "url": "https://www.youtube.com/shorts/4tNnUPp9Ugg",
  "src": "https://www.youtube.com/embed/4tNnUPp9Ugg?autoplay=1&mute=1&playsinline=1&loop=1&playlist=4tNnUPp9Ugg",
  "poster": "https://i.ytimg.com/vi/4tNnUPp9Ugg/hqdefault.jpg",
  "seconds": 167,
  "checked": 1798357545593
 },
 {
  "id": "yB6MLL1x5RYE",
  "at": 1798310607000,
  "views": 423647,
  "likes": 3605,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "BUTTER HACK MOM VS SON",
  "author": "SpeedMcQueen",
  "url": "https://www.youtube.com/shorts/B6MLL1x5RYE",
  "src": "https://www.youtube.com/embed/B6MLL1x5RYE?autoplay=1&mute=1&playsinline=1&loop=1&playlist=B6MLL1x5RYE",
  "poster": "https://i.ytimg.com/vi/B6MLL1x5RYE/hqdefault.jpg",
  "seconds": 8,
  "checked": 1798357545607
 },
 {
  "id": "yEV2hNKwmsqE",
  "at": 1798326018000,
  "views": 295101,
  "likes": 18471,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "Deadlock Should Add My OC",
  "author": "JonnyRaZeR",
  "url": "https://www.youtube.com/shorts/EV2hNKwmsqE",
  "src": "https://www.youtube.com/embed/EV2hNKwmsqE?autoplay=1&mute=1&playsinline=1&loop=1&playlist=EV2hNKwmsqE",
  "poster": "https://i.ytimg.com/vi/EV2hNKwmsqE/hqdefault.jpg",
  "seconds": 43,
  "checked": 1798357545607
 },
 {
  "id": "yAfN89Yuao9g",
  "at": 1798315220000,
  "views": 151721,
  "likes": 5204,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "Never let them know your next move",
  "author": "smoshpit",
  "url": "https://www.youtube.com/shorts/AfN89Yuao9g",
  "src": "https://www.youtube.com/embed/AfN89Yuao9g?autoplay=1&mute=1&playsinline=1&loop=1&playlist=AfN89Yuao9g",
  "poster": "https://i.ytimg.com/vi/AfN89Yuao9g/hqdefault.jpg",
  "seconds": 26,
  "checked": 1798357563112
 },
 {
  "id": "ywdWTVFnc5Wc",
  "at": 1798282135000,
  "views": 1463312,
  "likes": 42156,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Sketch",
  "title": "Who’s right in this Arguments? 👦🏻👧🏻😤 #shorts #couple #comedy",
  "author": "nickandcarrie",
  "url": "https://www.youtube.com/shorts/wdWTVFnc5Wc",
  "src": "https://www.youtube.com/embed/wdWTVFnc5Wc?autoplay=1&mute=1&playsinline=1&loop=1&playlist=wdWTVFnc5Wc",
  "poster": "https://i.ytimg.com/vi/wdWTVFnc5Wc/hqdefault.jpg",
  "seconds": 60,
  "checked": 1798357596400
 },
 {
  "id": "yu_VPcgOEtDE",
  "at": 1798331353000,
  "views": 477167,
  "likes": 31307,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "Our Christmas haul but my brother just got coal￼",
  "author": "NickWilkins",
  "url": "https://www.youtube.com/shorts/u_VPcgOEtDE",
  "src": "https://www.youtube.com/embed/u_VPcgOEtDE?autoplay=1&mute=1&playsinline=1&loop=1&playlist=u_VPcgOEtDE",
  "poster": "https://i.ytimg.com/vi/u_VPcgOEtDE/hqdefault.jpg",
  "seconds": 112,
  "checked": 1798357597076
 },
 {
  "id": "yhDpQZb0F2rw",
  "at": 1798304454000,
  "views": 149324,
  "likes": 9811,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "You’ve heard of Hogwarts, but have you heard of… #KeyandPeele # #HarryPotterHBO",
  "author": "comedycentral",
  "url": "https://www.youtube.com/shorts/hDpQZb0F2rw",
  "src": "https://www.youtube.com/embed/hDpQZb0F2rw?autoplay=1&mute=1&playsinline=1&loop=1&playlist=hDpQZb0F2rw",
  "poster": "https://i.ytimg.com/vi/hDpQZb0F2rw/hqdefault.jpg",
  "seconds": 162,
  "checked": 1798357597731
 },
 {
  "id": "y8shblk3PL4Q",
  "at": 1798288292000,
  "views": 143219,
  "likes": 685,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Sketch",
  "title": "That Dumb guy in movies🙂‍↕️😭 #comedy #funny #movies #skit #funnyshorts #explorepage",
  "author": "MG TV",
  "url": "https://www.youtube.com/shorts/8shblk3PL4Q",
  "src": "https://www.youtube.com/embed/8shblk3PL4Q?autoplay=1&mute=1&playsinline=1&loop=1&playlist=8shblk3PL4Q",
  "poster": "https://i.ytimg.com/vi/8shblk3PL4Q/hqdefault.jpg",
  "seconds": 27,
  "checked": 1798357805663
 },
 {
  "id": "y1u9z8sl7hzc",
  "at": 1798302631000,
  "views": 213641,
  "likes": 10211,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "AVENGERS Doomsday Cast is the Funniest...😂😂😂 #avengers #doomsday #funny #robertdowneyjr #mcu #foryou",
  "author": "RankStellar",
  "url": "https://www.youtube.com/shorts/1u9z8sl7hzc",
  "src": "https://www.youtube.com/embed/1u9z8sl7hzc?autoplay=1&mute=1&playsinline=1&loop=1&playlist=1u9z8sl7hzc",
  "poster": "https://i.ytimg.com/vi/1u9z8sl7hzc/hqdefault.jpg",
  "seconds": 98,
  "checked": 1798357805663
 },
 {
  "id": "yWA6enfVlDdI",
  "at": 1798303650000,
  "views": 115088,
  "likes": 366,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Sketch",
  "title": "HILARIOUS!! #humor #memes #cute #funny #funnyvideos #comedy #shorts",
  "author": "chinface",
  "url": "https://www.youtube.com/shorts/WA6enfVlDdI",
  "src": "https://www.youtube.com/embed/WA6enfVlDdI?autoplay=1&mute=1&playsinline=1&loop=1&playlist=WA6enfVlDdI",
  "poster": "https://i.ytimg.com/vi/WA6enfVlDdI/hqdefault.jpg",
  "seconds": 8,
  "checked": 1798357808914
 },
 {
  "id": "y9hCnHB5aANk",
  "at": 1798300802000,
  "views": 1601297,
  "likes": 16361,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "This is so funny, l couldn't stop laughing #funny #funnyvideos#duet",
  "author": "Manga Deepdive",
  "url": "https://www.youtube.com/shorts/9hCnHB5aANk",
  "src": "https://www.youtube.com/embed/9hCnHB5aANk?autoplay=1&mute=1&playsinline=1&loop=1&playlist=9hCnHB5aANk",
  "poster": "https://i.ytimg.com/vi/9hCnHB5aANk/hqdefault.jpg",
  "seconds": 73,
  "checked": 1798357808914
 },
 {
  "id": "yEFDbKSsCu5I",
  "at": 1798272138000,
  "views": 104111,
  "likes": 1427,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Fails",
  "title": "Top Funny Fails You Need to See Today #shorts",
  "author": "야구 비트",
  "url": "https://www.youtube.com/shorts/EFDbKSsCu5I",
  "src": "https://www.youtube.com/embed/EFDbKSsCu5I?autoplay=1&mute=1&playsinline=1&loop=1&playlist=EFDbKSsCu5I",
  "poster": "https://i.ytimg.com/vi/EFDbKSsCu5I/hqdefault.jpg",
  "seconds": 178,
  "checked": 1798357810581
 },
 {
  "id": "ydwt5tXwD_gk",
  "at": 1798308937000,
  "views": 101648,
  "likes": 701,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Fails",
  "title": "Comedy Skits, Funny Fails & Hilarious Moments 😂🎭 Laugh Out Loud Viral Humor",
  "author": "حان الوقت",
  "url": "https://www.youtube.com/shorts/dwt5tXwD_gk",
  "src": "https://www.youtube.com/embed/dwt5tXwD_gk?autoplay=1&mute=1&playsinline=1&loop=1&playlist=dwt5tXwD_gk",
  "poster": "https://i.ytimg.com/vi/dwt5tXwD_gk/hqdefault.jpg",
  "seconds": 24,
  "checked": 1798357831917
 },
 {
  "id": "yDTSoQumr5hc",
  "at": 1798325128000,
  "views": 218652,
  "likes": null,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Fails",
  "title": "Hilarious Trick to Get Water 🤣",
  "author": "React Corner",
  "url": "https://www.youtube.com/shorts/DTSoQumr5hc",
  "src": "https://www.youtube.com/embed/DTSoQumr5hc?autoplay=1&mute=1&playsinline=1&loop=1&playlist=DTSoQumr5hc",
  "poster": "https://i.ytimg.com/vi/DTSoQumr5hc/hqdefault.jpg",
  "seconds": 13,
  "checked": 1798357810581
 },
 {
  "id": "yleemtP9cp9o",
  "at": 1798284142000,
  "views": 173278,
  "likes": null,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Fails",
  "title": "Funny Prank With Mom 😂",
  "author": "MrStory10",
  "url": "https://www.youtube.com/shorts/leemtP9cp9o",
  "src": "https://www.youtube.com/embed/leemtP9cp9o?autoplay=1&mute=1&playsinline=1&loop=1&playlist=leemtP9cp9o",
  "poster": "https://i.ytimg.com/vi/leemtP9cp9o/hqdefault.jpg",
  "seconds": 28,
  "checked": 1798357810581
 },
 {
  "id": "yn3jXTXtdeE4",
  "at": 1798297282000,
  "views": 373771,
  "likes": null,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "GTA V Funny Moments #gta #shorts",
  "author": "Adore 3D",
  "url": "https://www.youtube.com/shorts/n3jXTXtdeE4",
  "src": "https://www.youtube.com/embed/n3jXTXtdeE4?autoplay=1&mute=1&playsinline=1&loop=1&playlist=n3jXTXtdeE4",
  "poster": "https://i.ytimg.com/vi/n3jXTXtdeE4/hqdefault.jpg",
  "seconds": 6,
  "checked": 1798357810591
 },
 {
  "id": "yjBi3OfgpZ4A",
  "at": 1798279476000,
  "views": 3899408,
  "likes": 16024,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Fails",
  "title": "🤯💥Boom Trend my version 🤣#boom #trending #funny #fail #fails",
  "author": "Elen Hovakimyan",
  "url": "https://www.youtube.com/shorts/jBi3OfgpZ4A",
  "src": "https://www.youtube.com/embed/jBi3OfgpZ4A?autoplay=1&mute=1&playsinline=1&loop=1&playlist=jBi3OfgpZ4A",
  "poster": "https://i.ytimg.com/vi/jBi3OfgpZ4A/hqdefault.jpg",
  "seconds": 10,
  "checked": 1798357831917
 },
 {
  "id": "yuFk2aC0S4gE",
  "at": 1798291520000,
  "views": 115877,
  "likes": 1059,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "Try not to laugh part 326 #tomholland #funny #trytolaugh #reaction",
  "author": "Tommy Laughing Hub",
  "url": "https://www.youtube.com/shorts/uFk2aC0S4gE",
  "src": "https://www.youtube.com/embed/uFk2aC0S4gE?autoplay=1&mute=1&playsinline=1&loop=1&playlist=uFk2aC0S4gE",
  "poster": "https://i.ytimg.com/vi/uFk2aC0S4gE/hqdefault.jpg",
  "seconds": 18,
  "checked": 1798357833499
 },
 {
  "id": "ymJZSDuTtcGg",
  "at": 1798294651000,
  "views": 249738,
  "likes": 2555,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Sketch",
  "title": "Kids with Monkey Cap🐒😂#shorts #comedy #funny #monkeycap",
  "author": "OLIDA  Vlogs and Vines",
  "url": "https://www.youtube.com/shorts/mJZSDuTtcGg",
  "src": "https://www.youtube.com/embed/mJZSDuTtcGg?autoplay=1&mute=1&playsinline=1&loop=1&playlist=mJZSDuTtcGg",
  "poster": "https://i.ytimg.com/vi/mJZSDuTtcGg/hqdefault.jpg",
  "seconds": 31,
  "checked": 1798357871737
 },
 {
  "id": "yk7xeDocuXNA",
  "at": 1798305374000,
  "views": 371372,
  "likes": 22667,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Sketch",
  "title": "Santa And His Elves The Day After Christmas #comedy",
  "author": "Biggy Bailey",
  "url": "https://www.youtube.com/shorts/k7xeDocuXNA",
  "src": "https://www.youtube.com/embed/k7xeDocuXNA?autoplay=1&mute=1&playsinline=1&loop=1&playlist=k7xeDocuXNA",
  "poster": "https://i.ytimg.com/vi/k7xeDocuXNA/hqdefault.jpg",
  "seconds": 63,
  "checked": 1798357871733
 },
 {
  "id": "ydMaV3zED7ss",
  "at": 1798304149000,
  "views": 607948,
  "likes": 33360,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Sketch",
  "title": "POV: Cyclists #animation #pov #comedy #skit #cyclists",
  "author": "WhiplashPOV",
  "url": "https://www.youtube.com/shorts/dMaV3zED7ss",
  "src": "https://www.youtube.com/embed/dMaV3zED7ss?autoplay=1&mute=1&playsinline=1&loop=1&playlist=dMaV3zED7ss",
  "poster": "https://i.ytimg.com/vi/dMaV3zED7ss/hqdefault.jpg",
  "seconds": 19,
  "checked": 1798357875643
 },
 {
  "id": "yvYpO6Yzfc1E",
  "at": 1798290276000,
  "views": 126985,
  "likes": null,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Meme",
  "title": "random funny memes #1 😭 #dankememes #memes #shorts",
  "author": "SW1FT",
  "url": "https://www.youtube.com/shorts/vYpO6Yzfc1E",
  "src": "https://www.youtube.com/embed/vYpO6Yzfc1E?autoplay=1&mute=1&playsinline=1&loop=1&playlist=vYpO6Yzfc1E",
  "poster": "https://i.ytimg.com/vi/vYpO6Yzfc1E/hqdefault.jpg",
  "seconds": 26,
  "checked": 1798357875639
 },
 {
  "id": "yhaqckGglfk0",
  "at": 1798315204000,
  "views": 320367,
  "likes": 13322,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Meme",
  "title": "SEND THIS TO YOUR BESTIE WITHOUT CONTEXT! #bestie #funny #memes #comedy #shorts",
  "author": "HamaSamaKun",
  "url": "https://www.youtube.com/shorts/haqckGglfk0",
  "src": "https://www.youtube.com/embed/haqckGglfk0?autoplay=1&mute=1&playsinline=1&loop=1&playlist=haqckGglfk0",
  "poster": "https://i.ytimg.com/vi/haqckGglfk0/hqdefault.jpg",
  "seconds": 11,
  "checked": 1798357875639
 },
 {
  "id": "yEARHbTs-1Ag",
  "at": 1798297340000,
  "views": 571797,
  "likes": 11141,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Meme",
  "title": "They’re always right #military #militaryeverything #army #funny #memes #viral",
  "author": "Ben Dover",
  "url": "https://www.youtube.com/shorts/EARHbTs-1Ag",
  "src": "https://www.youtube.com/embed/EARHbTs-1Ag?autoplay=1&mute=1&playsinline=1&loop=1&playlist=EARHbTs-1Ag",
  "poster": "https://i.ytimg.com/vi/EARHbTs-1Ag/hqdefault.jpg",
  "seconds": 8,
  "checked": 1798357875639
 },
 {
  "id": "yNwJc662YXos",
  "at": 1798288238000,
  "views": 1169580,
  "likes": null,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Pranks",
  "title": "Funny Height Prank😂 #bts",
  "author": "BeingChicken",
  "url": "https://www.youtube.com/shorts/NwJc662YXos",
  "src": "https://www.youtube.com/embed/NwJc662YXos?autoplay=1&mute=1&playsinline=1&loop=1&playlist=NwJc662YXos",
  "poster": "https://i.ytimg.com/vi/NwJc662YXos/hqdefault.jpg",
  "seconds": 26,
  "checked": 1798357879672
 },
 {
  "id": "yFF4kMRHGVG8",
  "at": 1798301026000,
  "views": 322632,
  "likes": 1377,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Shorts",
  "title": "She has a pretty convincing argument! Funny Family #funny",
  "author": "Madam Family Life",
  "url": "https://www.youtube.com/shorts/FF4kMRHGVG8",
  "src": "https://www.youtube.com/embed/FF4kMRHGVG8?autoplay=1&mute=1&playsinline=1&loop=1&playlist=FF4kMRHGVG8",
  "poster": "https://i.ytimg.com/vi/FF4kMRHGVG8/hqdefault.jpg",
  "seconds": 78,
  "checked": 1798357892855
 },
 {
  "id": "ysfJjbRSU-f4",
  "at": 1798294362000,
  "views": 159317,
  "likes": 4457,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Meme",
  "title": "He’s upset me for the last time… #hyetal0425 #christmas #funny #relatable #memes",
  "author": "Hyetal0425",
  "url": "https://www.youtube.com/shorts/sfJjbRSU-f4",
  "src": "https://www.youtube.com/embed/sfJjbRSU-f4?autoplay=1&mute=1&playsinline=1&loop=1&playlist=sfJjbRSU-f4",
  "poster": "https://i.ytimg.com/vi/sfJjbRSU-f4/hqdefault.jpg",
  "seconds": 10,
  "checked": 1798357892859
 },
 {
  "id": "yMmmQL4tGcq8",
  "at": 1798322533000,
  "views": 377004,
  "likes": 9713,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Meme",
  "title": "relatable memes 28 #tiktok #voiceover #memes #shorts",
  "author": "Cheap Noodle",
  "url": "https://www.youtube.com/shorts/MmmQL4tGcq8",
  "src": "https://www.youtube.com/embed/MmmQL4tGcq8?autoplay=1&mute=1&playsinline=1&loop=1&playlist=MmmQL4tGcq8",
  "poster": "https://i.ytimg.com/vi/MmmQL4tGcq8/hqdefault.jpg",
  "seconds": 23,
  "checked": 1798357892859
 },
 {
  "id": "ynnMkyxgXp_4",
  "at": 1798286860000,
  "views": 570324,
  "likes": 18573,
  "platform": "YouTube",
  "kind": "embed",
  "tag": "Animals",
  "title": "Funny cats #funny #reltyx #ytshorts #viral #trending #fyp #shortsfeed #ytfeeds #feed #cats #cat #yt",
  "author": "Reltyx",
  "url": "https://www.youtube.com/shorts/nnMkyxgXp_4",
  "src": "https://www.youtube.com/embed/nnMkyxgXp_4?autoplay=1&mute=1&playsinline=1&loop=1&playlist=nnMkyxgXp_4",
  "poster": "https://i.ytimg.com/vi/nnMkyxgXp_4/hqdefault.jpg",
  "seconds": 24,
  "checked": 1798357895142
 }
]
const ram=new Map()
async function get(url,format='json'){
 const r=await fetch(url,{signal:AbortSignal.timeout(10500),headers:{Accept:format==='json'?'application/json':format==='html'?'text/html':'application/rss+xml,application/xml,text/xml'}})
 if(!r.ok)throw Error('HTTP '+r.status)
 return format==='json'?r.json():r.text()
}
function parseRSS(s,network){
 const out=[]
 for(const m of s.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)){
  const part=n=>clean(m[1].match(new RegExp('<'+n+'[^>]*>([\\s\\S]*?)</'+n+'>','i'))?.[1]?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1'))
  const title=part('title'),url=part('link'),at=Date.parse(part('pubDate'))
  if(!recent(at)||!url.startsWith('https://news.google.com/')||avoid.test(title)||!joke.test(title)||!part('source').toLowerCase().includes(network.toLowerCase()))continue
  if(network==='LinkedIn'&&!/video|clip|skit|reel/i.test(title))continue
  if(network==='Reddit'&&!/video|clip|watch|footage|v\.redd/i.test(title))continue
  if((title.match(/[a-z]/ig)||[]).length<5)continue
  out.push({title:title.split(' - '+network)[0].slice(0,160),url,at,platform:network})
 }
 return out.slice(0,12)
}
async function query(key,env){
 if(Object.hasOwn(topics,key))return discover(topics[key])
 if(Object.hasOwn(sets,key))return checkSet(sets[key])
 if(key==='youtube'){
  if(!env.YOUTUBE_API_KEY)throw Error('Not configured')
  const api=(method,args)=>get('https://www.googleapis.com/youtube/v3/'+method+'?'+new URLSearchParams({...args,key:env.YOUTUBE_API_KEY}))
  const s=await api('search',{part:'snippet',type:'video',videoEmbeddable:'true',videoSyndicated:'true',videoDuration:'short',q:'funny shorts|skit shorts|funny fails',order:'viewCount',regionCode:'US',relevanceLanguage:'en',maxResults:50,safeSearch:'strict',publishedAfter:new Date(Date.now()-24*HOUR).toISOString()})
  const ids=s.items.map(v=>v.id.videoId).join(',')
  if(!ids)return []
  const v=await api('videos',{part:'snippet,contentDetails,statistics,status',id:ids})
  return v.items.filter(z=>z.status.embeddable&&/^PT(?:(?:1M)?\d+S|1M)$/.test(z.contentDetails.duration)).map(z=>({id:'y'+z.id,platform:'YouTube',kind:'embed',tag:'Shorts',title:clean(z.snippet.title),author:z.snippet.channelTitle,url:'https://www.youtube.com/shorts/'+z.id,at:Date.parse(z.snippet.publishedAt),src:'https://www.youtube.com/embed/'+z.id+'?autoplay=1&mute=1&playsinline=1',poster:z.snippet.thumbnails.medium.url,likes:z.statistics.likeCount==null?null:num(z.statistics.likeCount),views:num(z.statistics.viewCount),comments:num(z.statistics.commentCount),shares:null})).filter(accept)
 }
 if(key==='daily'){
  const r=await get('https://api.dailymotion.com/videos?search=funny&sort=recent&fields=id,title,created_time,duration,views_total,thumbnail_360_url,owner.screenname&limit=100')
  return r.list.filter(x=>x.duration>4&&x.duration<=90&&x.views_total>0&&joke.test(x.title)).map(x=>({id:'d'+x.id,platform:'Dailymotion',kind:'embed',tag:'Shorts',at:x.created_time*1000,author:x['owner.screenname'],title:clean(x.title),url:'https://www.dailymotion.com/video/'+x.id,src:'https://www.dailymotion.com/embed/video/'+x.id,poster:x.thumbnail_360_url,views:x.views_total,likes:null,shares:null,comments:null})).filter(accept)
 }
 if(Object.hasOwn(indexes,key)){
  const terms=key==='LinkedIn'?'(comedy OR hilarious) (skit OR video)':key==='Reddit'?'(funny OR hilarious) (watch OR video)':key==='Facebook'?'(funny OR hilarious) (video OR reels)':'(funny OR memes OR hilarious OR comedy)'
  const s=await get('https://news.google.com/rss/search?q='+encodeURIComponent('site:'+indexes[key]+' '+terms+' when:1d')+'&hl=en-US&gl=US&ceid=US:en','xml')
  return parseRSS(s,key)
 }
 throw Error('Unknown channel')
}
async function channel(key,env){
 const now=Date.now(), old=ram.get(key)
 if(old?.until>now)return old.data
 const data=await query(key,env).then(items=>({items,checked:now})).catch(err=>({items:[],checked:now,error:/^(HTTP \d+|Not configured)$/.test(err.message)?err.message:'Unavailable'}))
 if(!data.error)ram.set(key,{until:now+(Object.hasOwn(indexes,key)?1200000:480000),data})
 return data
}
export default {
 async fetch(request,env={}){
  const {pathname}=new URL(request.url)
  if(pathname==='/recent')return Response.json(recentScan.filter(r=>recent(r.at)&&r.views>=100000),{headers:{'cache-control':'no-store'}})
  if(pathname==='/')return new Response(page,{headers:{'content-type':'text/html; charset=utf-8','referrer-policy':'strict-origin-when-cross-origin','x-content-type-options':'nosniff','cache-control':'no-cache'}})
  const key=pathname.split('/')[2]
  if(pathname.startsWith('/feed/')&&[...Object.keys(sets),...Object.keys(topics),...Object.keys(indexes),'daily','youtube'].includes(key)){
   const data=await channel(key,env)
   return Response.json(Object.hasOwn(indexes,key)?data:{...data,items:data.items.filter(r=>recent(r.at)&&r.views>=100000)},{headers:{'cache-control':'private, max-age=240'}})
  }
  return new Response('Not found',{status:404})
 }
}

const page=[
"<!doctype html>",
"<html lang=\"en\">",
"<head>",
"<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">",
"<title>ReactionDesk • Comedy feed</title>",
"<style>",
":root{color-scheme:dark;--lime:#d0ff5b;--bg:#0c0d10;--gray:#acadb6;--line:#292a31;--card:#17181e}*{box-sizing:border-box}",
"#saveDialog input[type=number]{width:92px;padding:10px;border-radius:8px;border:1px solid #555;background:#111;font-size:16px}#rights{accent-color:var(--lime)}body{background:var(--bg);color:#f7f7fa;margin:0;font:16px/1.45 \"Segoe UI\",system-ui,sans-serif;overflow-x:hidden}button,select,a{color:inherit;font:inherit;text-decoration:none}button,select,.btn{cursor:pointer;border:0;border-radius:11px;background:#202128;padding:11px 16px;font-weight:600;display:inline-flex;align-items:center;gap:8px;justify-content:center;transition:background .16s}button:hover,.btn:hover{background:#30313a}button:focus-visible,a:focus-visible,select:focus-visible{outline:2px solid var(--lime)}button:disabled{opacity:.55;cursor:wait}svg{width:20px;height:20px;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;fill:none;flex:none}header{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:16px max(3vw,22px);border-bottom:1px solid var(--line)}.brand{font-weight:800;letter-spacing:-1px;font-size:22px;display:flex;align-items:center;gap:10px}.brand svg{width:36px;height:36px;stroke:none}.lime{background:var(--lime);color:#13180b;font-weight:750}.lime:hover{background:#e1ff94}",
"nav{display:flex;gap:5px}nav button{background:transparent;color:var(--gray);font-size:15px}nav button.active{color:white;background:#23242b}nav span{color:var(--lime)}",
"main{width:min(1400px,95vw);margin:24px auto;display:grid;gap:clamp(16px,2.8vw,55px);grid-template-columns: minmax(235px,1fr) auto minmax(260px,1fr);align-items:center;--height:min(calc(100dvh - 134px),850px,53vw)}",
"#deck{grid-column:2;grid-row:1;position:relative;background:#14151a;border-radius:24px;height:var(--height);aspect-ratio:9/16;isolation:isolate;overflow:hidden;box-shadow:0 18px 70px #0005;touch-action:pan-x}",
"#player,#player video,#player iframe,.poster{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;border:0}#player{display:grid;place-items:center;background:#050508;z-index:0}#player video{z-index:1}.poster{filter:blur(32px) brightness(.38);transform:scale(1.3);object-fit:cover;pointer-events:none}#player iframe{z-index:5}#deck .controls{position:absolute;bottom:0;left:0;right:0;display:flex;align-items:center;gap:9px;padding:55px 18px 18px;background:linear-gradient(transparent,#000b);z-index:2;pointer-events:none}.controls button,.controls input{pointer-events:auto}#deck button{background:#13131a9e;backdrop-filter:blur(12px);border-radius:50%;padding:10px}#deck button:hover{background:#000c}#deck .ctr{position:absolute;top:15px;left:16px;border-radius:22px;font-size:14px;font-weight:650;padding:5px 11px;background:#070811a8;z-index:2}",
"#deck .ck{position:absolute;top:14px;right:14px;z-index:2}#progress{accent-color:var(--lime);width:100%;min-width:0;height:4px;margin:0 2px}#clock{font-size:13px;font-variant-numeric:tabular-nums}",
"#about{grid-column:1;grid-row:1;min-width:0;padding-left:8px}.over{color:var(--lime);font-size:13px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase}.by{display:flex;align-items:center;gap:8px;color:var(--gray);font-size:14px;margin:12px 0;overflow-wrap:anywhere}.source{color:white;font-weight:650}.by span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
"h1,h2,h3,p{margin:0}h1{font-size:clamp(27px,2.5vw,43px);line-height:1.11;letter-spacing:-.04em;overflow-wrap:anywhere;margin:12px 0 18px;text-wrap:pretty;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden}",
".metrics{display:flex;gap:22px;border-block:1px solid var(--line);padding:18px 0;margin:22px 0}.metrics strong{font-size:22px;letter-spacing:-.03em}.metrics small{display:block;color:var(--gray);font-size:14px}",
".actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.actions button,.actions .btn{font-size:15px}.on{color:var(--lime)!important}.on svg{fill:var(--lime);stroke:var(--lime)}",
".sub{font-size:14px;color:var(--gray)}.hint{display:flex;gap:12px;align-items:center;margin-top:30px;color:#999ba5;font-size:14px}.hint button{padding:9px;border-radius:50%}",
"#rail{min-width:0;height:var(--height);display:flex;flex-direction:column}h2{font-size:23px;letter-spacing:-.6px}#railHead,.line{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.line{margin:14px 0}select{appearance:none;padding:8px 30px 8px 12px;font-size:14px;background:#1b1c21 url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 8l5 5 5-5' stroke='%23bbb' stroke-width='2' fill='none'/%3E%3C/svg%3E\") no-repeat right 8px center/16px}",
"#queue{overflow:auto;min-height:0;scrollbar-width:thin;scrollbar-color:#34343b transparent;padding-right:6px}",
".tile{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:transparent;border:1px solid transparent;justify-content:start;padding:9px 10px;margin:2px 0;border-radius:13px;overflow:hidden}.tile img{height:77px;width:55px;object-fit:cover;border-radius:8px;background:#262932;flex:none}.tile.active{background:#cfff5810;border-color:#d0ff5b80}.tile.active .idx{color:var(--lime)}.idx{font-size:14px;color:#848791;font-variant-numeric:tabular-nums}.tile div{min-width:0}.tile strong,.tile small{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;font-size:15px;line-height:1.35}.tile small{font-size:13px;font-weight:450;color:var(--gray);margin-top:6px;-webkit-line-clamp:1}",
"#foot{margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:8px}#foot button{padding:7px 9px;font-size:14px}.empty,#load{text-align:center;margin:auto;max-width:420px;padding:20px;color:var(--gray);place-self:center}.empty p,#load p{margin:12px 0}#load{grid-column:1/-1;min-height:300px;display:grid;align-content:center;gap:8px}#load h2,.empty h2{color:white}.spinner{display:inline-block;width:30px;height:30px;border-radius:50%;border:3px solid #46464d;border-top-color:var(--lime);animation:spin 1s linear infinite;margin:0 auto 14px}@keyframes spin{to{transform:rotate(360deg)}}[hidden]{display:none!important}",
"dialog{background:#15161c;color:white;border:1px solid #393941;border-radius:20px;padding:24px;max-width:min(94vw,700px);width:100%;max-height:88dvh}dialog::backdrop{background:#04050ad9;backdrop-filter:blur(5px)}.report{margin-top:15px;border-top:1px solid var(--line);padding-top:14px}summary{cursor:pointer;font-weight:650;padding:6px 0}.report a{display:block;color:#dbeca8;padding:8px 0;font-size:15px}#report h3{margin:18px 0 4px}#report small{color:#abacb6}#toast{position:fixed;z-index:10;bottom:22px;left:50%;transform:translateX(-50%);background:#e0fda6;color:#10200e;padding:12px 18px;border-radius:14px;width:max-content;max-width:92vw;font-size:14px;font-weight:650}",
"@media(max-width:1030px){main{grid-template-columns:auto minmax(260px,1fr);max-width:900px;--height:min(1000px,calc(100dvh - 145px),77vw);gap:20px 26px;align-items:start}#deck{grid-column:1;grid-row:1/3;position:sticky;top:12px}#about{grid-column:2;padding-left:0}#rail{grid-column:2;grid-row:2;height:400px}.hint{display:none}.metrics{padding:10px 0;margin:14px 0}nav button{padding:9px 10px}}",
"@media(max-width:740px){header{flex-wrap:wrap;padding:10px 13px;gap:10px}.brand{font-size:19px}.brand svg{width:30px;height:30px}nav{order:3;width:100%}nav button{flex:1;padding:7px;font-size:14px}nav svg{display:none}#generate{padding:10px 14px;font-size:15px}main{display:flex;flex-direction:column;align-items:stretch;width:100%;margin:0 auto;gap:14px}#deck{order:-1;position:relative;top:0;width:100%;height:calc(100dvh - 200px);max-height:155vw;min-height:340px;border-radius:0;touch-action:pan-x}#about,#rail{padding:0 15px}.metrics,.hint,.over{display:none}h1{font-size:22px;-webkit-line-clamp:2;margin:0 0 6px}.by{margin:5px 0}.actions{margin:8px 0}#rail{height:530px;padding-bottom:22px}.tile img{height:65px}.actions button,.actions .btn{font-size:14px;padding:10px}#foot{margin-bottom:12px}#deck .controls{padding:35px 14px 12px}}",
"#load:not([hidden])~#rail{grid-column:1/-1;grid-row:auto;width:min(460px,95vw);height:auto;margin:auto}#load:not([hidden])~#rail #foot{display:none}#load:not([hidden])~#rail #queue{display:none}#load:not([hidden])~#rail #railTitle{font-size:0}#load:not([hidden])~#rail #railTitle:after{content:\"Filters\";font-size:18px}",
"@media(max-width:740px){.metrics{display:flex}.hint{display:flex;margin:8px 0}#deck{height:min(128vw,calc(100dvh - 268px))}}",
"[hidden]{display:none!important}.by{flex-wrap:wrap} .hint{display:flex;margin:12px 0}.hint button{min-width:34px}#rail .tile small{font-size:12px}#rail .tile strong{font-size:14px}#rail .tile{padding:9px 6px;gap:8px}#foot .sub{font-size:12px}",
"#history{display:flex;align-items:center;gap:6px;padding:0 0 10px}#history button{padding:6px 9px;font-size:12px;font-weight:600}#remaining{font-size:12px;color:var(--gray);margin-left:auto}#foot{gap:4px}#more{white-space:nowrap}#foot .sub{line-height:1.3}",
"</style></head>",
"<body>",
"<header><div class=\"brand\"><svg viewBox=\"0 0 40 40\" aria-hidden=\"true\"><rect width=\"40\" height=\"40\" rx=\"12\" fill=\"#d0ff5b\"/><path d=\"M10 10l14 10-14 10zM24 10l8 10-8 10h-5l8-10-8-10z\" fill=\"#111\"/></svg>ReactionDesk</div>",
"<nav><button id=\"live\" class=\"active\">Feed</button><button id=\"library\">Saved <span id=\"nb\">0</span></button><button id=\"sources\">Sources</button></nav><button class=\"lime\" id=\"generate\">Generate 10</button></header>",
"<main>",
"<section id=\"load\" aria-live=\"polite\"><div class=\"spinner\"></div><h2>Finding funny videos…</h2><p id=\"msg\">Checking the last 24 hours</p></section>",
"<section id=\"about\" hidden></section>",
"<section id=\"deck\" hidden aria-label=\"Video player\"><div id=\"player\"></div><div class=\"ctr\" id=\"position\"></div><button class=\"ck\" id=\"bookmark\" aria-label=\"Save clip\"></button>",
"<div class=\"controls\" id=\"controls\"><button id=\"toggle\" aria-label=\"Play or pause\"></button><input type=\"range\" id=\"progress\" min=\"0\" max=\"1000\" value=\"0\" aria-label=\"Seek\"><span id=\"clock\">0:00</span><button id=\"audio\" aria-label=\"Toggle sound\"></button></div></section>",
"<aside id=\"rail\" hidden><div id=\"railHead\"><h2 id=\"railTitle\">Your queue</h2><select id=\"window\" aria-label=\"Time window\"><option value=\"24\">Last 24 hours</option><option value=\"today\">Today, Eastern</option><option value=\"6\">Last 6 hours</option></select></div>",
"<div class=\"line\"><strong id=\"floor\" style=\"color:var(--lime);font-size:14px\">100K+ views</strong><span class=\"sub\" id=\"scanned\"></span><button id=\"export\" class=\"sub\" style=\"padding:6px 10px\">Export list</button></div><div id=\"history\"><button id=\"older\">Previous batch</button><button id=\"newer\">Newer batch</button><span id=\"remaining\"></span></div><div id=\"queue\"></div><div id=\"foot\"><span class=\"sub\" id=\"status\"></span><button id=\"more\">Next clip</button></div></aside>",
"</main>",
"<dialog id=\"info\"><div class=\"line\"><h2>Source report</h2><button id=\"close\">Close</button></div><div id=\"report\"></div></dialog><dialog id=\"saveDialog\"><div class=\"line\"><h2>Reaction cut</h2><button id=\"cancel\">Close</button></div><video id=\"inputPreview\" style=\"max-height:22vh;width:100%;background:#080808\" playsinline controls></video><p>Save a vertical clip with the bottom 720 pixels left open for your facecam. Stay on this tab while the cut plays. Available source audio is included if the browser supports it.</p><div class=\"line\"><label>Start (s) <input type=\"number\" min=\"0\" step=\"0.1\" id=\"startAt\"></label><label>End (s) <input type=\"number\" min=\"1\" step=\"0.1\" id=\"stopAt\"></label></div><p class=\"sub\" id=\"length\"></p><p style=\"margin:20px 0\"><label><input type=\"checkbox\" id=\"rights\"> I own this footage or have permission to edit it.</label></p><button id=\"make\" class=\"lime\" disabled>Prepare cut</button><p style=\"margin-top:15px\" id=\"result\" role=\"status\"></p></dialog><div id=\"toast\" hidden role=\"status\"></div>",
"<input id=\"localVideo\" type=\"file\" accept=\"video/*\" hidden>",
"",
"<script>",
"const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]))",
"const $=id=>document.getElementById(id)",
"const icons={save:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z',play:'M6 4l14 8-14 8z',pause:'M8 5v14m8-14v14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',skip:'M4 5l11 7-11 7zM19 5v14',back:'M20 5L9 12l11 7zM5 5v14',link:'M10 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2m2 5a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',no:'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0M7 12h10',add:'M4 12h16m-8-8v16'}",
"const icon=k=>'<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"'+icons[k]+'\"/></svg>'",
"const channels=[\"skits\",\"couples\",\"comedy\",\"family\",\"games\",\"jokes\",\"memes\",\"funny\",\"parody\"],keys=[...channels,'daily','youtube']",
"const names=['YouTube','Instagram','Facebook','Reddit','LinkedIn','TikTok']",
"const pull=(key,defaultVal)=>{try{return JSON.parse(localStorage.getItem('rd5.'+key))??defaultVal}catch{return defaultVal}}",
"const put=(k,v)=>{try{localStorage.setItem('rd5.'+k,JSON.stringify(v))}catch{}}",
"const saved=pull('saved',{}),historySeen=pull('seen',{}),votes=pull('votes',{}),hidden=pull('hide',{})",
"let rows=[],list=[],batch=[],idx=0,lib=false,hls,media,muted=true,sources={},running=false,toastTimer,loadTimer,touchY,stamp=0,lastSwipe=0,failed=new Set(),liveDay=''",
"const readable=d=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/New_York'})",
"const compact=n=>n==null?'–':Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n)",
"const age=t=>{const n=Math.max(0,(Date.now()-t)/60000);return n<60?Math.floor(n)+'m ago':n<1440?Math.floor(n/60)+'h ago':readable(t)}",
"const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')",
"const label=r=>r.title.replace(/https?:\\/\\/\\S+|#[\\w-]+/g,'').trim()||r.tag+' by @'+r.author.split('.')[0]",
"const notify=s=>{clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3400)}",
"const updateCount=()=>$('nb').textContent=Object.keys(saved).length",
"const eligible=r=>{const a=Date.now()-r.at;return (Number.isSafeInteger(r.views)&&r.views>=100000)&&!hidden[r.id]&&!failed.has(r.id)&&a>=0&&a<86400000&&($('window').value==='today'?readable(r.at)===readable(Date.now()):a<Number($('window').value)*3600000)}",
"function score(r){",
" const hours=(Date.now()-r.at)/3600000",
" const eng=(r.likes||0)+(r.shares||0)*3+(r.comments||0)*2+(r.views||0)*.008",
" const local=/\\b(usa|us|america|new jersey|florida|texas|new york|ohio|nyc|nfl|nba|california|thanksgiving|walmart|costco|target|thanksgiving|dallas|chicago|saturday night live)\\b/i.test(r.title)",
" return Math.log1p(eng/Math.pow(1+hours,.63))*12+(local?8:0)+(r.tag==='Meme'?5:0)+Math.max(-10,Math.min(10,votes[r.tag]||0))+(saved[r.id]?-4:0)",
"}",
"function choose(pool,limit=10){",
" const output=[],used={},types={}",
" const sorted=pool.filter(eligible).map(r=>({...r,rank:score(r)}))",
" const unseen=sorted.filter(r=>!historySeen[r.id])",
" if(unseen.length>=limit)sorted.splice(0,sorted.length,...unseen)",
" while(sorted.length&&output.length<limit){",
"  const val=r=>r.rank-(used[r.author]||0)*18-(types[r.tag]||0)*3-(historySeen[r.id]?100:0)",
"  sorted.sort((a,b)=>val(b)-val(a));const v=sorted.shift();used[v.author]=(used[v.author]||0)+1;types[v.tag]=(types[v.tag]||0)+1;output.push(v)",
" }",
" return output",
"}",
"function unique(clips){",
" const ids=new Set(),titles=new Set()",
" return clips.filter(r=>{",
"  const key=r.title.toLowerCase().replace(/https?:\\S+|#\\w+|[^a-z0-9]+/g,'')",
"  if(ids.has(r.id)||(key.length>24&&titles.has(key)))return false",
"  ids.add(r.id);titles.add(key);return true",
" })",
"}",
"function report(){",
" const values=k=>sources[k]?.items||[]",
" const stats=[['YouTube Shorts',channels],['Topic search',Object.keys(sources).filter(k=>k.startsWith('topic'))],['Dailymotion',['daily']],['YouTube Data API',['youtube']]]",
" $('report').innerHTML='<p class=\"sub\">Generate 10 searches up to 12 additional topics per click when fewer than 10 unseen clips are ready. The player checks recent Shorts from 27 comedy and entertainment channels and searches Dailymotion. Only videos with a reported view count of 100,000 or higher qualify. English and US humor are preferred. Post dates use a rolling 24-hour window unless you select a shorter filter. An upload date does not establish when a clip was filmed.</p><h3>Latest search · 100K+ views</h3>'+stats.map(([name,ids])=>{",
"  const a=unique(ids.flatMap(values)), err=ids.filter(k=>sources[k]?.error)",
"  return '<div class=\"line\"><span>'+name+'</span><small>'+a.length+' videos'+(!ids.every(k=>sources[k])?' · checking':err.length?' · '+(ids.length>1?err.length+' groups unavailable':esc(sources[err[0]].error)):'')+'</small></div>'",
" }).join('')+'<p class=\"sub\">The queue can also use earlier verified results while an upload is under 24 hours old. Each clip shows when counts were checked. Ranked by likes, reposts, comments and available views adjusted for age. We favor different creators and learn from saves and skips on this device. Scores estimate momentum, not guaranteed virality. Discovery does not grant reuse rights.</p><h3>More networks</h3><p class=\"sub\">US Google News searches of public posts. These links open the source through Google. They may require a login. Index dates and mentions are not verified video metrics, so these are separate from the player.</p>'+names.map(k=>{",
" const a=values(k),desc=!sources[k]?'checking':sources[k].error||(a.length+' lead'+(a.length===1?'':'s'))",
" return '<details class=\"report\"><summary>'+k+' · '+esc(desc)+'</summary>'+a.map(v=>'<a href=\"'+esc(v.url)+'\" rel=\"noreferrer noopener\" target=\"_blank\">'+esc(v.title)+' <small> · '+age(v.at)+'</small></a>').join('')+(!a.length?'<p class=\"sub\">No verified results in this scan.</p>':'')+'</details>'",
" }).join('')+'<p class=\"sub\" style=\"margin-top:20px\">Feeds may refresh from cache for up to 8 minutes, indexed searches for up to 20. The optional YouTube Data API requires a key. The public Shorts scan runs independently. No accounts are connected.</p>'",
"}",
"function dispose(){",
" stamp++;clearTimeout(loadTimer);if(hls)hls.destroy();hls=null",
" if(media){media.onerror=null;media.onloadeddata=null;media.pause();media.removeAttribute('src');media.load();media=null}",
" $('player').replaceChildren()",
"}",
"function draw(){",
" updateCount()",
" $('history').hidden=lib",
" $('older').hidden=pageIndex>=past.length-1;$('newer').hidden=pageIndex===0",
" $('remaining').textContent=rows.filter(r=>eligible(r)&&!historySeen[r.id]).length+' unseen'",
" $('railTitle').textContent=lib?'Saved clips':'Up next'",
" $('library').classList.toggle('active',lib);$('live').classList.toggle('active',!lib);$('floor').hidden=$('window').hidden=lib",
" $('scanned').textContent=lib?list.length+' saved':list.length+' in queue'",
" const cached=list.filter(r=>r.cached).length",
" $('status').textContent=lib?'Stored on this device':running?'Refreshing…':cached?cached+' from recent scans':list.length>=10?liveDay:'Only '+list.length+' meet your filters'",
" $('more').disabled=!list.length;$('queue').innerHTML=list.map((r,i)=>'<button class=\"tile '+(idx===i?'active':'')+'\" data-i=\"'+i+'\"><span class=\"idx\">'+String(i+1).padStart(2,'0')+'</span><img loading=\"lazy\" alt=\"\" src=\"'+esc(r.poster||'')+'\"><div><strong>'+esc(label(r))+'</strong><small>'+esc(r.platform)+' · '+compact(r.views)+' views · '+(r.likes==null?'Likes hidden':compact(r.likes)+' likes')+' · '+age(r.at)+'</small></div></button>').join('')",
" const cur=$('queue').children[idx]",
" if(cur){const root=$('queue'),y=cur.offsetTop-root.firstElementChild.offsetTop;if(y<root.scrollTop||y+cur.offsetHeight>root.scrollTop+root.clientHeight)root.scrollTop=Math.max(y-root.clientHeight/3,0)}",
" $('export').disabled=!list.length",
"}",
"function desc(r){",
" const favor=!!saved[r.id]",
" $('position').textContent=(idx+1)+' / '+list.length",
" $('bookmark').innerHTML=icon('save');$('bookmark').classList.toggle('on',favor)",
" $('about').innerHTML='<div class=\"over\">Comedy · '+esc(r.tag)+'</div><h1>'+esc(label(r))+'</h1><div class=\"by\"><span class=\"source\">'+esc(r.platform)+'</span> · '+age(r.at)+'<span>@'+esc(r.author)+'</span><span>'+(r.checked?'Counts checked '+age(r.checked):'')+'</span></div><div class=\"metrics\">'+[[r.views,'Views'],[r.likes,'Likes'],[r.shares,'Reposts'],[r.comments,'Replies']].filter(x=>x[0]!=null||x[1]==='Likes').slice(0,3).map(([n,l])=>'<div><strong>'+(n==null?'Hidden':n.toLocaleString(\"en-US\"))+'</strong><small>'+l+'</small></div>').join('')+'</div><div class=\"actions\"><button id=\"save\" class=\"'+(favor?'on':'')+'\">'+icon('save')+(favor?'Saved':'Save')+'</button><a class=\"btn\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"'+esc(r.url)+'\">'+icon('link')+'Original</a><button id=\"reject\">'+icon('no')+'Not funny</button>'+'<button id=\"cut\" title=\"Use a local copy you have permission to edit\">Cut local file</button>'+'</div><div class=\"hint\"><button id=\"prev\" aria-label=\"Previous clip\">'+icon('back')+'</button><button id=\"skip\" aria-label=\"Next clip\">'+icon('skip')+'</button> Use ↑ ↓ for clips</div>'",
" $('cut').onclick=()=>$('localVideo').click();$('save').onclick=save;$('reject').onclick=reject",
" $('prev').onclick=()=>move(-1);$('skip').onclick=()=>move(1)",
"}",
"function show(i){",
" dispose();idx=Math.max(0,Math.min(i,list.length-1))",
" const r=list[idx],seq=stamp;draw()",
" $('load').hidden=true;$('rail').hidden=false;$('deck').hidden=!r;$('about').hidden=!r",
" if(!r){",
"  $('load').hidden=false;$('load').innerHTML='<h2>'+(lib?'No saved clips yet':'No eligible clips in this window')+'</h2><p>'+(lib?'Save a clip from your feed to find it here.':'No new clips with 100,000 confirmed views. Check source availability or widen the time window.')+'</p><button id=\"return\">Back to feed</button>'",
"  if(!lib&&$('window').value==='24'){$('return').textContent='Check sources';$('return').onclick=()=>$('sources').click();return}",
"  $('return').onclick=()=>{$('window').value='24';lib=false;batch=choose(rows);list=batch;show(0)}",
"  return",
" }",
" desc(r);$('controls').hidden=r.kind==='embed';$('progress').value=0;$('clock').textContent='0:00'",
" $('bookmark').hidden=$('position').hidden=r.kind==='embed';if(r.kind==='embed'){",
" const fr=document.createElement('iframe');fr.referrerPolicy='strict-origin-when-cross-origin';fr.src=r.src;fr.allow='autoplay; encrypted-media; picture-in-picture';fr.allowFullscreen=true;fr.title=label(r);$('player').append(fr);return",
" }",
"}",
"function toggle(){if(media){if(media.paused)media.play().catch(()=>{});else media.pause()}}",
"function save(){",
" const r=list[idx];if(!r)return",
" const add=!saved[r.id]",
" if(add)saved[r.id]=r;else delete saved[r.id]",
" votes[r.tag]=(votes[r.tag]||0)+(add?2:-2);put('votes',votes);put('saved',saved)",
" if(lib){list=Object.values(saved).reverse();show(idx)}else {desc(r);updateCount()}",
" notify(add?'Saved on this device':'Removed from saved')",
"}",
"function reject(){",
" const r=list[idx];if(!r)return",
" hidden[r.id]=Date.now();put('hide',hidden);votes[r.tag]=(votes[r.tag]||0)-3;put('votes',votes)",
" delete saved[r.id];put('saved',saved)",
" const pos=batch.findIndex(c=>c.id===r.id)",
" if(pos!==-1){batch.splice(pos,1);const next=choose(rows.filter(x=>!historySeen[x.id]&&!batch.some(y=>x.id===y.id)),1)[0];if(next){batch.push(next);historySeen[next.id]=Date.now();put('seen',historySeen)}}",
" list=lib?Object.values(saved).reverse():batch;show(idx);notify('Hidden. Fewer like this next time.')",
"}",
"function move(n){",
" if(!list.length)return",
" if(idx+n>=list.length&&!lib){generate();return}",
" show((idx+n+list.length)%list.length)",
"}",
"const freshClips=pool=>choose(pool.filter(r=>!historySeen[r.id]))",
"let past=pull('batches',[]),pageIndex=0",
"function recordBatch(){",
" batch.forEach(r=>historySeen[r.id]=Date.now())",
" put('seen',historySeen)",
" past=[batch.map(r=>r.id),...past].slice(0,50);put('batches',past);pageIndex=0",
"}",
"function reviewBatch(direction){",
" let target=pageIndex+direction",
" while(target>=0&&target<past.length){",
"  const items=past[target].map(id=>rows.find(r=>r.id===id)).filter(r=>r&&eligible(r))",
"  if(items.length){pageIndex=target;list=batch=items;lib=false;show(0);return}",
"  target+=direction",
" }",
" notify('No more batches in this time window.')",
"}",
"function pick(){",
" lib=false",
" const selected=freshClips(rows)",
" if(selected.length){list=batch=selected;recordBatch();show(0);return}",
" list=batch=rows.filter(eligible).sort((a,b)=>b.views-a.views).slice(0,10);show(0)",
" if(list.length)notify('Showing previously found clips for this time window.')",
"}",
"async function scan(k){",
" try{const r=await fetch('/feed/'+k,{signal:AbortSignal.timeout(24500)});if(!r.ok)throw Error();sources[k]=await r.json()}",
" catch{sources[k]={items:[],error:'Unavailable'}}",
" if($('info').open)report()",
"}",
"function combine(ids){",
" const results=ids.flatMap(k=>(sources[k]?.items||[]).map(r=>({...r,checked:sources[k].checked})))",
" rows=unique([...results,...rows].sort((a,b)=>b.checked-a.checked)).filter(r=>r.views>=100000&&Date.now()-r.at<86400000)",
" put('cache',rows)",
"}",
"async function runScan(ids){",
" let done=0",
" const finish=async k=>{await scan(k);combine([k]);done++",
"  $('generate').textContent='Scanning '+done+'/'+ids.length",
"  if($('msg'))$('msg').textContent=freshClips(rows).length+' new clips found'",
" }",
" await Promise.all(ids.map(finish))",
"}",
"async function generate(event){",
" const boot=event?.type==='DOMContentLoaded'",
" if(running||$('saveDialog').open)return",
" running=true;$('generate').disabled=true;$('library').disabled=true;$('live').disabled=true;$('window').disabled=true",
" $('generate').textContent='Searching…'",
" if(!list.length){$('load').hidden=false;$('load').innerHTML='<div class=\"spinner\"></div><h2>Checking 100K+ Shorts…</h2><p id=\"msg\">Checking the last 24 hours</p>'}",
" try{",
"  if(boot){",
"   let initial=[]",
"   try{initial=await (await fetch('/recent',{signal:AbortSignal.timeout(3500)})).json()}catch{}",
"   rows=unique([...pull('cache',[]),...initial].sort((a,b)=>b.checked-a.checked)).filter(r=>r.views>=100000&&Date.now()-r.at<86400000).map(r=>({...r,cached:true}))",
"   const current=(past[0]||[]).map(id=>rows.find(r=>r.id===id)).filter(r=>r&&eligible(r))",
"   if(current.length){list=batch=current;show(0)}",
"   else if(rows.some(eligible)){",
"    const previousPool=rows.filter(r=>historySeen[r.id]&&eligible(r)).sort((a,b)=>historySeen[b.id]-historySeen[a.id])",
"    list=batch=previousPool.length?previousPool.slice(0,10):choose(rows)",
"    recordBatch();show(0)",
"   }",
"   if(list.length&&freshClips(rows).length>=10){",
"    Promise.all(keys.map(async k=>{await scan(k);combine([k])})).then(()=>{if(!running&&!lib&&list.length){list=batch=list.map(r=>rows.find(v=>v.id===r.id)||r);draw();desc(list[idx])}})",
"   }else await runScan(keys)",
"  }",
"  if(!boot||!list.length){",
"   for(let turn=0;turn<3&&freshClips(rows).length<10;turn++){",
"    const start=pull('topicIndex',0)%60",
"    const more=Array.from({length:4},(_,i)=>'topic'+((start+i)%60))",
"    put('topicIndex',(start+4)%60)",
"    await runScan(more)",
"   }",
"   if(!boot&&freshClips(rows).length<10&&Date.now()-pull('checkedAt',0)>480000){await runScan(keys);put('checkedAt',Date.now())}",
"  }",
"  if(boot)put('checkedAt',Date.now())",
"  liveDay='Last scan '+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})",
" }catch{notify('Some sources did not respond. Your current queue is safe.')}",
" finally{",
"  running=false;$('generate').innerHTML=icon('add')+'Generate 10';$('generate').disabled=false;$('library').disabled=false;$('live').disabled=false;$('window').disabled=false",
" }",
" if($('saveDialog').open)return",
" if(boot&&list.length){",
"  list=batch=list.map(r=>rows.find(v=>v.id===r.id)||r)",
"  draw();desc(list[idx])",
" }else{",
"  const next=freshClips(rows)",
"  if(next.length){",
"   lib=false;list=batch=next;recordBatch();show(0)",
"   notify(next.length+' new clip'+(next.length===1?'':'s')+' · 100K+ views each')",
"  }else{",
"   const keep=list[idx]?.id",
"   if(!lib)list=batch=batch.filter(eligible)",
"   if(!list.length||keep!==list[idx]?.id)show(0);else draw()",
"   $('status').textContent='Queue unchanged'",
"   notify('No new 100K+ matches in this scan. Your queue is unchanged.')",
"  }",
" }",
" if(boot)for(const k of names)await scan(k)",
"}",
"$('older').onclick=()=>reviewBatch(1)",
"$('newer').onclick=()=>reviewBatch(-1)",
"$('live').onclick=()=>{if(!lib)return;lib=false;list=batch;show(0)}",
"$('library').onclick=()=>{lib=true;list=Object.values(saved).reverse();show(0)}",
"$('bookmark').onclick=save;$('toggle').onclick=toggle;$('more').onclick=()=>move(1)",
"$('audio').onclick=()=>{muted=!muted;if(media)media.muted=muted;$('audio').innerHTML=icon(muted?'mute':'sound')}",
"$('progress').oninput=e=>{if(media&&isFinite(media.duration))media.currentTime=media.duration*e.target.value/1000}",
"$('window').onchange=pick;$('queue').onclick=e=>{const b=e.target.closest('[data-i]');if(b)show(+b.dataset.i)}",
"$('sources').onclick=()=>{media?.pause();report();$('info').showModal()};$('close').onclick=()=>$('info').close()",
"$('info').onclose=()=>media?.play().catch(()=>{})",
"$('generate').onclick=generate",
"$('export').onclick=()=>{",
" const a=document.createElement('a');a.download='ReactionDesk-'+new Date().toISOString().slice(0,10)+'.json'",
" a.href=URL.createObjectURL(new Blob([JSON.stringify(list.map(({title,author,platform,at,url,likes,shares,comments,views})=>({title,author,platform,date:new Date(at).toISOString(),url,likes,shares,comments,views})),null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)",
"}",
"document.addEventListener('keydown',e=>{",
" if($('saveDialog').open||$('info').open||e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey)return",
" if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();move(e.key==='ArrowDown'?1:-1)}",
" if(e.code==='Space'&&!['BUTTON','INPUT','A'].includes(e.target.tagName)){e.preventDefault();toggle()}",
"})",
"document.querySelector('main').addEventListener('wheel',e=>{if(e.target.closest('#rail')||!list.length)return;e.preventDefault();if(Math.abs(e.deltaY)>12&&Date.now()-lastSwipe>530){lastSwipe=Date.now();move(Math.sign(e.deltaY))}},{passive:false})",
"$('deck').addEventListener('touchstart',e=>touchY=e.touches[0].clientY,{passive:true})",
"$('deck').addEventListener('touchend',e=>{const dy=touchY-e.changedTouches[0].clientY;if(Math.abs(dy)>45)move(Math.sign(dy))})",
"updateCount();window.addEventListener('DOMContentLoaded',generate)",
"// Only operate on a playable, CORS-enabled native video. Embedded players stay on their source.",
"let recording=false,objectURL",
"$('localVideo').onchange=()=>{",
" const file=$('localVideo').files[0];if(!file)return",
" $('localVideo').value=''",
" if(objectURL)URL.revokeObjectURL(objectURL)",
" objectURL=URL.createObjectURL(file)",
" $('player').replaceChildren()",
" media=$('inputPreview')",
" media.onloadeddata=exportSetup",
" media.onerror=()=>{notify('Cannot open that video file');show(idx)}",
" media.src=objectURL",
"}",
"function exportSetup(){",
" if(!media||!media.captureStream||!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){notify('Use Chrome for local recording.');show(idx);return}",
" media.pause()",
" const dur=Number.isFinite(media.duration)?media.duration:0",
" if(!dur||media.readyState<2){notify('Wait for video playback to load.');return}",
" $('startAt').value=0;$('stopAt').value=Math.min(30,Math.floor(dur*10)/10)",
" $('stopAt').max=dur;$('startAt').max=dur;$('rights').checked=false;$('make').disabled=true",
" $('length').textContent='Available length '+dur.toFixed(1)+'s · Maximum cut 60s'",
" $('result').replaceChildren();$('saveDialog').showModal()",
"}",
"async function capture(){",
" const v=media,r=list[idx],a=Number($('startAt').value),b=Number($('stopAt').value)",
" if(!v||!$('rights').checked||!(a>=0&&b-a>=1&&b-a<=60&&b<=v.duration)){notify('Check clip times and permission');$('length').textContent='Select 1–60 seconds within '+(v?.duration||0).toFixed(1)+'s.';return}",
" const format=['video/mp4;codecs=avc1.42002a,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(f=>MediaRecorder.isTypeSupported(f))",
" if(!format){$('length').textContent='Recording format unavailable in this browser.';return}",
" let timer,track,canvasStream,rec,frame,stopCapture",
" recording=true;$('make').disabled=true;$('cancel').textContent='Stop';$('result').textContent='Preparing…'",
" const old=v.currentTime,wasMuted=v.muted",
" try{",
"  v.pause();v.loop=false",
"  if(Math.abs(v.currentTime-a)>.03)await new Promise((resolve,reject)=>{timer=setTimeout(()=>reject(Error('Seek timed out')),8000);v.onseeked=()=>{clearTimeout(timer);resolve()};v.currentTime=a})",
"  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920",
"  const c=canvas.getContext('2d',{alpha:false})",
"  const draw=()=>{",
"   const z=Math.min(1080/v.videoWidth,1200/v.videoHeight)",
"   const w=Math.round(z*v.videoWidth),h=Math.round(z*v.videoHeight)",
"   c.fillStyle='#0b0c10';c.fillRect(0,0,1080,1920)",
"   c.drawImage(v,(1080-w)/2,(1200-h)/2,w,h)",
"   c.fillStyle='#ddd';c.font='bold 22px sans-serif';c.fillText(r.platform+'  ·  @'+r.author,32,1190,960)",
"  }",
"  draw();canvasStream=canvas.captureStream(30)",
"  track=v.captureStream()",
"  for(const audio of track.getAudioTracks())canvasStream.addTrack(audio)",
"  const chunks=[]",
"  rec=new MediaRecorder(canvasStream,{mimeType:format,videoBitsPerSecond:6000000})",
"  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}",
"  await new Promise((resolve,reject)=>{",
"   rec.onstop=resolve;rec.onerror=()=>reject(Error('Encoding failed'))",
"   rec.start(500);v.play().catch(reject)",
"   stopCapture=()=>{if(rec.state!=='inactive')rec.stop()}",
"   timer=setTimeout(()=>reject(Error('Playback timed out')),10000+1800*(b-a))",
"   const render=()=>{",
"    if(!recording||v.ended||v.currentTime>=b){stopCapture();return}",
"    draw();$('result').textContent='Preparing video · '+Math.max(0,Math.round((v.currentTime-a)/(b-a)*100))+'%'",
"    frame=requestAnimationFrame(render)",
"   };render()",
"  })",
"  if(!recording)return",
"  if(!chunks.length)throw Error('No frames')",
"  const blob=new Blob(chunks,{type:format.split(';')[0]})",
"  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.className='btn lime'",
"  link.download='Reaction-'+r.id.slice(0,22)+(format.includes('mp4')?'.mp4':'.webm')",
"  link.textContent='Save '+(format.includes('mp4')?'MP4':'WebM')+' · '+(blob.size/1048576).toFixed(1)+' MB'",
"  $('result').replaceChildren(link);setTimeout(()=>URL.revokeObjectURL(link.href),600000)",
" }catch(e){$('result').textContent='This player cannot export the clip. Use Original to check the source.'}",
" finally{",
"  clearTimeout(timer);cancelAnimationFrame(frame);stopCapture?.()",
"  for(const s of [track,canvasStream])s?.getTracks().forEach(t=>t.stop())",
"  v.pause();v.onseeked=null;v.loop=true;v.muted=wasMuted;v.currentTime=old",
"  recording=false;$('make').disabled=!$('rights').checked;$('cancel').textContent='Close'",
" }",
"}",
"$('cancel').onclick=()=>{recording=false;$('saveDialog').close()}",
"$('saveDialog').onclose=()=>{recording=false;show(idx);URL.revokeObjectURL(objectURL);objectURL=null}",
"$('rights').onchange=()=>$('make').disabled=recording||!$('rights').checked",
"$('make').onclick=capture",
"",
"</script></body></html>"
].join("\n");
