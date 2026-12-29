// Колонки и строки в атласе assets/produce.webp.
const PRODUCT_CATEGORIES = [
  {id:'fruit', name:'Фрукты', icon:'apple', tone:'yellow'},
  {id:'veg', name:'Овощи', icon:'carrot', tone:'green'},
  {id:'berry', name:'Ягоды', icon:'strawberry', tone:'pink'}
];
const PRODUCTS = [
 ['apple','Яблоко'],['pear','Груша'],['banana','Банан'],['orange','Апельсин'],['peach','Персик'],['mandarin','Мандарин'],
 ['carrot','Морковь'],['cucumber','Огурец'],['potato','Картофель'],['cabbage','Капуста'],['beet','Свёкла'],['onion','Лук'],
 ['strawberry','Клубника'],['raspberry','Малина'],['blueberry','Черника'],['currant','Смородина'],['blackberry','Ежевика'],['gooseberry','Крыжовник']
].map(([id,name],i)=>({id,name,category:PRODUCT_CATEGORIES[Math.floor(i/6)].id,col:i%6,row:Math.floor(i/6)}));
