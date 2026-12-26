// Players: {name, said, nick, nickSaid, boy, age, hair, skin}. Saved on this device only
const TONES=[['#ffe6d5','#f5cdb2'],['#ffd0aa','#f0b890'],['#d99f6e','#c48856'],['#8d5a3b','#774829']];
const HAIRS=[['#5b3418','#43240f'],['#1d1b1f','#000'],['#9a6432','#7d4e24'],['#e8bd62','#c99a3e'],['#c2562a','#9c3f1a']];
const LOOKS=[['long','bangs','wavy'],['short']].map(l=>HAIRS.flatMap(h=>l.map(c=>[...h,c])));
const SHIRTS=['#7a4fc9','#e8483a','#2f7de0','#d9641e'];
const readPlayers=()=>{try{return JSON.parse(localStorage.getItem('duck-game-players'))||[]}catch{return[]}};
const PLAYERS=readPlayers();
const TEAM=(l=>{
  const look=p=>LOOKS[+p.boy][p.hair%LOOKS[+p.boy].length],one=l.length===1,girls=l.every(p=>!p.boy);
  return{
    key:'duck-game-play',names:l.map(p=>p.name),pets:l.map(p=>[p.nick||p.name]),boy:l.map(p=>p.boy),together:one?girls?'ממשיכה':'ממשיך':girls?'ממשיכות':'ממשיכים',
    hair:l.map(p=>look(p)[0]),shade:l.map(p=>look(p)[1]),cut:l.map(p=>look(p)[2]),col:SHIRTS,card:['#0f8fa3','#2f7de0','#0f7a5c','#5b3fb8'],shell:['#e4dbff','#ffd9d3','#d8e8ff','#ffe3cf'],
    skin:TONES[0],skins:l.map(p=>TONES[p.skin]),level:l.map(p=>p.age<5?1:p.age===5?2:0),
    said:l.flatMap(p=>[[p.name,p.said||p.name],[p.nick,p.nickSaid||p.nick]]),say:'אני אֲנִי'
  };
})(PLAYERS.length?PLAYERS:[{name:'',nick:'',boy:false,age:6,hair:0,skin:0}]);
