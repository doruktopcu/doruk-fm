const $=id=>document.getElementById(id);
const pixels={
'D':['11110','10001','10001','10001','10001','10001','11110'],
'o':['00000','00000','01110','10001','10001','10001','01110'],
'r':['00000','00000','10110','11001','10000','10000','10000'],
'u':['00000','00000','10001','10001','10001','10011','01101'],
'k':['10000','10000','10001','10010','11100','10010','10001'],
'T':['11111','00100','00100','00100','00100','00100','00100'],
'p':['00000','00000','11110','10001','10001','10001','11110','10000','10000'],
'c':['00000','00000','01111','10000','10000','10000','01111'],
'O':['01110','10001','10001','10001','10001','10001','01110'],
'U':['10001','10001','10001','10001','10001','10001','01110'],
'A':['01110','10001','10001','11111','10001','10001','10001'],
'N':['10001','11001','11001','10101','10011','10011','10001'],
'K':['10001','10010','10100','11000','10100','10010','10001'],
'R':['11110','10001','10001','11110','10100','10010','10001'],
'F':['11111','10000','10000','11110','10000','10000','10000'],
'M':['10001','11011','10101','10101','10001','10001','10001']};
function pixelText(txt,spacing,rows){
let d='',x=0;
for(const ch of txt){if(ch===' '){x+=3.2;continue}
pixels[ch].forEach((r,y)=>[...r].forEach((a,i)=>{if(a==='1')d+='M'+(i+x)+' '+y+'h1.025v1.025h-1.025z'}));x+=5+spacing}
return '<svg aria-hidden="true" viewBox="0 0 '+(x-spacing+.1)+' '+rows+'"><path fill="currentColor" d="'+d+'"/></svg>'}
$('wordmark').innerHTML=pixelText('Doruk Topcu',1.45,9.1);$('fm').innerHTML=pixelText('DORUK FM',1.3,7.1);
const freqs=[88.4,92.6,96.2,104.8,100.6];
const hiddenStation=4;
// 06 in Morse, shared by the beacon and the receiver. A dash lasts three
// units, there is a unit between elements and three between the digits.
const plateCode=(()=>{
  const notes=[];
  let beat=0;
  for(const digit of ['-----','-....']){
    for(const symbol of digit){
      const duration=symbol==='-'?3:1;
      notes.push([.22+beat*.12,duration*.12]);
      beat+=duration+1;
    }
    beat+=2;
  }
  return notes;
})();
const stationData=[
 {label:['About','Hakkımda'], title:['Merhaba.','Merhaba.'],intro:['I’m Doruk. I work in software quality and research machine learning for genetic data in Ankara.','Ben Doruk. Ankara’da yazılım kalitesi ve genetik veriler için makine öğrenmesi üzerine çalışıyorum.'],cta:['More about me','Hakkımda']},
 {label:['Engineering','Yazılım'],title:['Engineering','Yazılım'],intro:['I build browser tools for jobs I keep doing by hand, like documenting bugs.','Hata raporlamak gibi tekrar eden işler için tarayıcı eklentileri geliştiriyorum.'],cta:['Browse my projects','Projelere göz at']},
 {label:['Research','Araştırma'],title:['Research','Araştırma'],intro:['Can a model tell which genetic changes cause disease?','Bir model, hangi genetik değişikliklerin hastalığa yol açtığını ayırt edebilir mi?'],cta:['Explore my research','Çalışmaları incele']},
 {label:['After hours','Mesai dışı'],title:['After hours','Mesai dışı'],intro:['I wrote a browser extension for brewing coffee. I still have to make the coffee.','Kahve demlemek için bir eklenti yazdım. Kahveyi hâlâ ben demliyorum.'],cta:['See the side projects','Diğer projeler']},
 {label:['06','06'],title:['Burası Ankara.','Burası Ankara.'],
  intro:['For the last window still lit across the street.','Karşı apartmanda ışığı hâlâ yanan o pencereye.'],
  cta:['Hear 06 in Morse','06’yı Mors alfabesiyle dinle']}
];
