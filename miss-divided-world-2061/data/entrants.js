(()=>{
const entries=[{"name": "Арвенна Йорет", "role": "Личный ассистент Курта Вистнера", "faction": "Аркадия", "faction_color": "#2ecc71", "slug": "арвенна-йорет", "measure": {"height": 178, "weight": 100, "eye_color": "Сине-зелёные", "hair_color": "Чёрные", "bust_size": 4}, "faction_id": "arcadia", "albumId": "39", "frames": [[1122, 1402], [1500, 1000], [1500, 844], [1500, 1000], [1122, 1402], [1500, 1000], [1500, 646]]}, {"name": "Найя Вильянуэва", "role": "Певица, звезда нусантарской поп-сцены", "faction": "Республика Нусантара", "faction_color": "#4fc3f7", "slug": "найя-вильянуэва", "measure": {"height": 169, "weight": 57, "eye_color": "Карие", "hair_color": "Чёрные", "bust_size": 3, "marks": "Асимметричное каре, золотой кафф"}, "faction_id": "nusantara", "albumId": "40", "frames": [[1500, 844], [1122, 1402], [1500, 1000], [1500, 844], [1122, 1402]]}, {"name": "Захра Кросс", "role": "Путешественница, радиоведущая и издательница", "faction": "Экваториальная сеть", "faction_color": "#d4a843", "slug": "захра-кросс", "measure": {"height": 176, "weight": 65, "eye_color": "Тёмно-карие с янтарным отливом", "hair_color": "Чёрные", "bust_size": 3}, "faction_id": "equatorial", "albumId": "41", "frames": [[1500, 1000]]}, {"name": "Халима Кросс", "role": "Владелица и управляющая фермерским хозяйством", "faction": "Экваториальная сеть", "faction_color": "#d4a843", "slug": "халима-кросс", "measure": {"height": 169, "weight": 70, "eye_color": "Тёмно-карие", "hair_color": "Тёмно-каштановые", "bust_size": 4}, "faction_id": "equatorial", "albumId": "42", "frames": [[1122, 1402], [1500, 844], [1500, 844]]}, {"name": "Нанами Хатано", "role": "Визажист, владелица студии красоты", "faction": "Япония", "faction_color": "#101012", "slug": "нанами-хатано", "measure": {"height": 168, "weight": 54, "eye_color": "Тёмно-карие", "hair_color": "Чёрные", "bust_size": 2, "marks": "Прямые волосы до ключиц, боковой пробор, родинка под левым глазом"}, "faction_id": "japan", "albumId": "43", "frames": [[1122, 1402], [1500, 844], [1500, 750], [1122, 1402], [1500, 844], [1122, 1402], [1500, 844]]}];
// Temporary marks for the five entrants. Keep the existing semifinal draw until rejudging.
const shows=[
 ['Марионетка','Пластический театр','83c6c5',[88,86,92,91,95,89,90],
 'В белом свете видны тонкие нити.','Сначала поднимается кисть Арвенны. Локоть отстаёт на полтакта, следом дёргается плечо. В следующий раз она успевает повернуть голову до того, как натянется нить.',
 'Свет сменяется красным. Арвенна садится на механический трон. На секунду в зале темно. Когда загораются лампы над судейским столом, нити уже висят над всеми семерыми.'],
 ['Официально запрещено','Концертный номер','e5b775',[85,83,91,94,84,86,88],
 'Эфир открывает срочный выпуск новостей.','Ведущая на экране объявляет запрет на выступление Найи Вильянуэвы. Из-под капюшона на сцене доносится знакомый голос. У ведущей он точно такой же.',
 'Найя сбрасывает плащ. Под прожекторами вспыхивают кристаллы. Перед последней фразой она набирает воздуха на целый припев. «Билеты на следующий концерт в Маниле уже в продаже!»'],
 ['Весь мир за пять минут','Комедийная миниатюра','efa479',[79,81,84,86,76,88,82],
 'На крышу автобуса обрушивается тропический ливень.','Захра умудряется удержать чемодан и за долю секунды решает, стоит ли рисковать жизнью ради шляпы. Шляпа улетает.',
 'Захра хлопает себя по карманам. Ещё раз. «Блядь. Паспорта».'],
 ['Пески Александрии','Песочная анимация','e2c29f',[89,91,87,83,88,90,86],
 'На световом столе проступает Александрия.','Девочка на качелях взлетает всё выше. Халима проводит ребром ладони по песку. На месте города остаются дюны и следы женщины с двумя детьми.',
 'Под деревом на ферме в Нордхуке теперь пятеро. С ветки свисают пустые качели. Халима убирает руки со стола. Ведущий даёт залу ещё несколько секунд.'],
 ['Одиннадцатая','Зеркальная постановка','abcfe0',[91,85,90,92,94,88,90],
 'В зеркальном зале одиннадцать одинаковых девушек.','Они движутся так слаженно, что взгляд цепляется за рябь у ног. Из воды показывается ещё одно лицо. Нанами тянет руку. Между кончиками пальцев падает капля.',
 'Поклон. В зале уже хлопают, когда рядом с промокшей Нанами появляется её точная копия. Волосы у той совершенно сухие. Нанами оборачивается. «А ты откуда?»']
]
const looks=[
 ['Чёрное платье с зелёной подкладкой шлейфа.','Чёрный асимметричный купальник','Смокинг с сине-зелёными лацканами'],
 ['На повороте золотой шлейф распахивается веером.','Золотой раздельный купальник','Сапфировое платье'],
 ['Медный топ и широкие светлые брюки.','Оранжевый раздельный купальник','Медное платье'],
 ['Халима придерживает длинный подол у ступеней.','Слитный купальник цвета морской волны','Изумрудное платье'],
 ['Нанами останавливается у зеркальной стены в платье цвета тёмной вишни.','Вишнёвый раздельный купальник','Золотая сакура на чёрном']
]
const points=[[64,61,68,76,62],[62,60,73,71,61],[65,69,65,68,60],[63,66,61,70,62],[61,60,71,74,60]]
const D=window.DW,R=D.rankings
D.addedActs=[]
entries.forEach(({frames,...c},i)=>{
 const {slug,name,albumId}=c,id=Number(albumId)
 const [title,genre,color,marks,intro,...body]=shows[i]
 D.addedActs.push({id,title,genre,color,marks,intro,body,frames})
 const [mode,swim,gown]=looks[i]
 const look=concept=>({concept,silhouette:concept+'.',detail:'',climax:mode})
 D.performances[slug]={arrival:{mode},swimwear:look(swim),gown:look(gown),hidden:{act:title,genre,staging:intro},opening:{detail:'Презентация участницы'},interview:{detail:'Интервью'},costume:{detail:'Фракционный костюм'}}
 c.arch=c.role;c.motive=c.role;c.img={};c.looks={4:'assets/media/looks/'+id+'-4.webp',5:'assets/media/looks/'+id+'-5.webp'}
 c.round_avg={};c.awards=[];c.provisional=true
 let total=0
 const rounds=['presentation','interview','swimwear','gown','costume','hidden']
 rounds.forEach((key,k)=>{
   const values=key==='hidden'?marks:[0,2,-3,4,-2,1,-2].map(n=>points[i][k]+n)
   const avg=+(values.reduce((a,b)=>a+b,0)/70).toFixed(4)
   D.scores[key][slug]={avg,judges:Object.fromEntries(D.jury.map((j,m)=>[j.id,values[m]/10])),provisional:true}
   c.round_avg[key]=avg;total+=avg*D.rounds[key].weight
 })
 c.total=+total.toFixed(4)
 const sorted=rounds.sort((a,b)=>c.round_avg[b]-c.round_avg[a])
 c.best_round=sorted[0];c.worst_round=sorted.at(-1)
 D.contestants.push(c)
 R.prelim.push({slug,name,total:c.total,provisional:true})
 R.final.push({slug,name,total:c.total,provisional:true,faction:c.faction,faction_id:c.faction_id,faction_color:c.faction_color,best_round:c.best_round,worst_round:c.worst_round})
})
const bySlug=new Map(D.contestants.map(c=>[c.slug,c]))
R.prelim.sort((a,b)=>b.total-a.total).forEach((r,i)=>bySlug.get(r.slug).prelim_rank=r.rank=i+1)
R.final.splice(20,R.final.length-20,...R.final.slice(20).sort((a,b)=>b.total-a.total))
R.final.forEach((r,i)=>{
 const c=bySlug.get(r.slug);c.placement=r.place=i+1
 if(i>=20)c.elim_band=r.band='Первый отбор · 43→20'
})

})();
