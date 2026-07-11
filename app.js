/* ===================================================================
 * 古文字·八字  Build ancient text and bazi
 * 八字排盘 / 万年历 / 古籍收集 / 数理分析
 * 农历与节气数据来自 calendar.js（jjonline，1900–2100）
 * =================================================================== */

const STEMS = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const BRANCHES = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const GAN_WX = {甲:'wood',乙:'wood',丙:'fire',丁:'fire',戊:'earth',己:'earth',庚:'metal',辛:'metal',壬:'water',癸:'water'};
const ZHI_WX = {子:'water',丑:'earth',寅:'wood',卯:'wood',辰:'earth',巳:'fire',午:'fire',未:'earth',申:'metal',酉:'metal',戌:'earth',亥:'water'};
const GAN_NUM = {甲:1,乙:2,丙:3,丁:4,戊:5,己:6,庚:7,辛:8,壬:9,癸:10};
const ZHI_NUM = {子:1,丑:2,寅:3,卯:4,辰:5,巳:6,午:7,未:8,申:9,酉:10,戌:11,亥:12};
const WX_NAME = {wood:'木',fire:'火',earth:'土',metal:'金',water:'水'};
const GZ_60 = Array.from({length:60}, (_,k)=> STEMS[k%10]+BRANCHES[k%12]);
const gzIndex = gz => GZ_60.indexOf(gz);

/* ---------- 四柱扩展信息：十二长生 / 空亡 / 神煞 ---------- */
const CS_NAMES = ['长生','沐浴','冠带','临官','帝旺','衰','病','死','墓','绝','胎','养'];
const GAN_CS = {
  '甲':['亥','子','丑','寅','卯','辰','巳','午','未','申','酉','戌'],
  '乙':['午','巳','辰','卯','寅','丑','子','亥','戌','酉','申','未'],
  '丙':['寅','卯','辰','巳','午','未','申','酉','戌','亥','子','丑'],
  '丁':['酉','申','未','午','巳','辰','卯','寅','丑','子','亥','戌'],
  '戊':['寅','卯','辰','巳','午','未','申','酉','戌','亥','子','丑'],
  '己':['酉','申','未','午','巳','辰','卯','寅','丑','子','亥','戌'],
  '庚':['巳','午','未','申','酉','戌','亥','子','丑','寅','卯','辰'],
  '辛':['子','亥','戌','酉','申','未','午','巳','辰','卯','寅','丑'],
  '壬':['申','酉','戌','亥','子','丑','寅','卯','辰','巳','午','未'],
  '癸':['卯','寅','丑','子','亥','戌','酉','申','未','午','巳','辰']
};
function changshengOf(dayGan, zhi){
  const arr = GAN_CS[dayGan]; if(!arr) return '';
  const i = arr.indexOf(zhi); return i < 0 ? '' : CS_NAMES[i];
}
function kongwangBranches(dayGan, dayZhi){
  const gi = STEMS.indexOf(dayGan), zi = BRANCHES.indexOf(dayZhi);
  if(gi < 0 || zi < 0) return [];
  const head = ((zi - gi) % 12 + 12) % 12;
  return [BRANCHES[(head + 10) % 12], BRANCHES[(head + 11) % 12]];
}
function sanheOf(zhi){
  if(zhi==='申'||zhi==='子'||zhi==='辰') return '水';
  if(zhi==='寅'||zhi==='午'||zhi==='戌') return '火';
  if(zhi==='亥'||zhi==='卯'||zhi==='未') return '木';
  if(zhi==='巳'||zhi==='酉'||zhi==='丑') return '金';
  return '';
}
const SH_MAP = {
  '水':{ma:'寅',tao:'酉',hua:'辰',jiang:'子'},
  '火':{ma:'申',tao:'卯',hua:'戌',jiang:'午'},
  '木':{ma:'巳',tao:'子',hua:'未',jiang:'卯'},
  '金':{ma:'亥',tao:'午',hua:'丑',jiang:'酉'}
};
const TIANYI = {
  '甲':['丑','未'],'戊':['丑','未'],'庚':['寅','午'],
  '乙':['子','申'],'己':['子','申'],
  '丙':['亥','酉'],'丁':['亥','酉'],
  '壬':['卯','巳'],'癸':['卯','巳'],'辛':['寅','午']
};
const YUEDE = {'火':'丙','水':'壬','木':'甲','金':'庚'};
const TIANDE = {
  '寅':{t:'干',v:'丁'},'卯':{t:'支',v:'申'},'辰':{t:'干',v:'壬'},'巳':{t:'干',v:'辛'},
  '午':{t:'支',v:'亥'},'未':{t:'干',v:'癸'},'申':{t:'支',v:'寅'},'酉':{t:'支',v:'辰'},
  '戌':{t:'干',v:'丙'},'亥':{t:'支',v:'卯'},'子':{t:'支',v:'午'},'丑':{t:'干',v:'庚'}
};
function guChenGuaShu(dayZhi){
  if(dayZhi==='寅'||dayZhi==='卯'||dayZhi==='辰') return ['巳','丑'];
  if(dayZhi==='巳'||dayZhi==='午'||dayZhi==='未') return ['申','辰'];
  if(dayZhi==='申'||dayZhi==='酉'||dayZhi==='戌') return ['亥','未'];
  if(dayZhi==='亥'||dayZhi==='子'||dayZhi==='丑') return ['寅','戌'];
  return ['',''];
}
function shenshaOf(zhi, gan, dayGan, dayZhi, monthZhi){
  const list = [];
  if((TIANYI[dayGan]||[]).includes(zhi)) list.push('天乙');
  const sh = sanheOf(dayZhi);
  if(sh){
    const m = SH_MAP[sh];
    if(zhi===m.ma) list.push('驿马');
    if(zhi===m.tao) list.push('桃花');
    if(zhi===m.hua) list.push('华盖');
    const jiangIdx = BRANCHES.indexOf(m.jiang);
    if(zhi===BRANCHES[(jiangIdx + 6) % 12]) list.push('灾煞');
    if(zhi===BRANCHES[(jiangIdx + 1) % 12]) list.push('官符');
  }
  const yd = YUEDE[sanheOf(monthZhi)];
  if(yd && gan === yd) list.push('月德');
  const td = TIANDE[monthZhi];
  if(td){ if(td.t==='支' && td.v===zhi) list.push('天德'); else if(td.t==='干' && td.v===gan) list.push('天德'); }
  const gc = guChenGuaShu(dayZhi);
  if(zhi===gc[0]) list.push('孤辰');
  if(zhi===gc[1]) list.push('寡宿');
  return list;
}
const LUNAR_MONTHS = ['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','腊月'];

/* ---------- 干支阴阳（阴/阳支，与小程序 bazi.js 同源） ---------- */
const YANG_ZHI = ['子','寅','辰','午','申','戌'];   // 阳支
const YIN_ZHI  = ['丑','卯','巳','未','酉','亥'];   // 阴支

// 农历「日」的中文显示：8 → 初八，20 → 二十，30 → 三十
function lunarDayLabel(n){
  const cn = ['零','一','二','三','四','五','六','七','八','九','十'];
  if (n <= 10) return '初' + cn[n];
  if (n < 20)  return '十' + cn[n - 10];
  if (n === 20) return '二十';
  if (n < 30)  return '廿' + cn[n - 20];
  return '三十';
}
/* ---------- 81 数理（姓名学） ---------- */
/* [序号, 五行, 吉凶, 含义]  吉凶: 吉/凶/半 */
const LIUSHIYI = [
 [1,'wood','吉','太极之数，万物开泰，大吉之象'],
 [2,'wood','凶','混沌未开，进退失据，艰难困苦'],
 [3,'fire','吉','进取如意，立业兴家，名利双收'],
 [4,'fire','凶','身遭凶变，破败辛苦，凡事难成'],
 [5,'earth','吉','福禄长寿，阴阳和合，安稳余庆'],
 [6,'earth','吉','安稳余庆，六亲和睦，丰厚圆满'],
 [7,'metal','吉','刚毅果断，独立权威，大吉之数'],
 [8,'metal','吉','意志坚刚，勤勉不懈，成功可期'],
 [9,'water','凶','兴尽凶始，虽得成功，后运多难'],
 [10,'water','凶','万事终局，空虚寂寞，悲惨之数'],
 [11,'wood','吉','稳健吉顺，挽回家运，大吉之数'],
 [12,'wood','凶','薄弱无力，志望难达，欠缺勇气'],
 [13,'fire','吉','智略超群，才艺兼备，富有权威'],
 [14,'fire','凶','忍得苦难，然而枉费，破家之象'],
 [15,'earth','吉','福寿圆满，涵养雅量，德高望重'],
 [16,'earth','吉','厚重载德，安富尊荣，财官双美'],
 [17,'metal','吉','刚柔兼修，突破万难，必获成功'],
 [18,'metal','吉','铁镜重磨，权威显达，有志竟成'],
 [19,'water','凶','多难挫折，灾害交加，万事受阻'],
 [20,'water','凶','非业破运，灾祸频至，短命之数'],
 [21,'wood','吉','明月中天，独立权威，首领之运'],
 [22,'wood','凶','秋草逢霜，怀才不遇，困难重重'],
 [23,'fire','吉','旭日东升，壮丽可嘉，功名荣达'],
 [24,'fire','吉','金钱丰惠，白手成家，财源广进'],
 [25,'earth','吉','英俊刚毅，资性英敏，成就可期'],
 [26,'earth','凶','变怪奇异，英雄遭难，波澜重叠'],
 [27,'metal','凶','欲望无止，多受诽谤，苦难缠身'],
 [28,'metal','凶','遭难废疾，家亲缘薄，逆境之数'],
 [29,'water','吉','智谋兼备，如龙得云，成就大业'],
 [30,'water','凶','浮沉不定，吉凶难分，晚景凄凉'],
 [31,'wood','吉','春日花开，智勇得志，功名可成'],
 [32,'wood','吉','侥幸贵人，天赐吉运，才略出众'],
 [33,'fire','吉','旭日升天，鸾凤相会，权威鼎盛'],
 [34,'fire','凶','破家亡身，灾难不绝，大凶之数'],
 [35,'earth','吉','温和平静，优雅发展，安稳余庆'],
 [36,'earth','凶','波澜重叠，风浪不息，侠气成仁'],
 [37,'metal','吉','权威显达，吉人天相，万事亨通'],
 [38,'metal','凶','意志薄弱，一生不得志，难望成功'],
 [39,'water','吉','富贵荣华，德泽四方，大业可成'],
 [40,'water','凶','退安守分，多事之非，晚景自苦'],
 [41,'wood','吉','德高望重，专心进取，可奏大功'],
 [42,'wood','凶','寒蝉在柳，十艺九不成，缺乏毅力'],
 [43,'fire','凶','散财破产，外祥内苦，前途暗淡'],
 [44,'fire','凶','烦闷逆境，破家亡身，灾祸惨淡'],
 [45,'earth','吉','顺风扬帆，富贵繁荣，可望成功'],
 [46,'earth','凶','罗网系身，离祖破家，一生多难'],
 [47,'metal','吉','点铁成金，开花结果，可获大功'],
 [48,'metal','吉','古松立鹤，德智兼备，可望成功'],
 [49,'water','凶','转变迁移，吉凶难定，患难淹留'],
 [50,'water','凶','小舟入海，吉凶参半，须防倾覆'],
 [51,'wood','半','盛衰交加，先盛后衰，须防反复'],
 [52,'wood','吉','卓识达眼，先见之明，功成名就'],
 [53,'fire','凶','曲卷推车，忧愁困苦，进退维谷'],
 [54,'fire','凶','石上栽花，难得长久，外荣内苦'],
 [55,'earth','凶','善恶兼得，半吉半凶，难定祸福'],
 [56,'earth','凶','浪里行舟，历尽艰辛，才成大业'],
 [57,'metal','吉','日照青松，寒雪逢春，可望有成'],
 [58,'metal','半','晚行遇月，沉浮不定，乏耐心者凶'],
 [59,'water','凶','寒蝉悲风，时运不济，徒劳无功'],
 [60,'water','凶','无谋无略，进退失据，暗淡无光'],
 [61,'wood','吉','牡丹独秀，名利双收，繁华之象'],
 [62,'wood','凶','衰败贫苦，一生拮据，难望安定'],
 [63,'fire','吉','富贵荣达，家运隆昌，天长地久'],
 [64,'fire','凶','骨肉分离，孤独悲愁，晚景凄凉'],
 [65,'earth','吉','巨流归海，富贵长寿，宏图大展'],
 [66,'earth','凶','进退维谷，艰难窘迫，晚景多难'],
 [67,'metal','吉','财通四海，天长地久，家门隆昌'],
 [68,'metal','吉','顺风吹帆，兴业立家，如意安康'],
 [69,'water','凶','非业非力，灾祸频来，难望安泰'],
 [70,'water','凶','残菊逢霜，虚弱短命，一生多难'],
 [71,'wood','半','石上金花，得失参半，乏耐心者凶'],
 [72,'wood','半','劳苦进取，中年可成，晚景安稳'],
 [73,'fire','凶','无勇无谋，处处受阻，难望成功'],
 [74,'fire','凶','残花经霜，沉沦逆境，一生多难'],
 [75,'earth','吉','退守得安，先苦后甘，晚景荣华'],
 [76,'earth','凶','离散败亡，骨肉分离，一生多难'],
 [77,'metal','半','半吉半凶，得失相兼，须防后患'],
 [78,'metal','凶','晚景凄凉，浮沉不定，难望安泰'],
 [79,'water','凶','云头望月，虚名虚利，一生难成'],
 [80,'water','凶','凶星入度，一生困穷，大凶之数'],
 [81,'wood','吉','万物回春，大富大贵，还本归元']
];
function liuShu(n){
  let x = n;
  if (x > 81) x = x - 80;            // 超过81减80取用
  if (x < 1) x = 1;
  const row = LIUSHIYI[x-1];
  return { num:x, wx:row[1], jx:row[2], desc:row[3] };
}

/* ---------- 笔画字典（康熙字典 63696 字，来自 strokes-data.js） ---------- */
const STROKE = typeof STROKE_DATA !== 'undefined' ? STROKE_DATA : {};

/* ---------- 古籍数据 ---------- */
// cat: 四部分类（经 / 子）；school: 学派；core: 核心思想标签
const BOOKS = [
  // ===== 经部（儒家经典）=====
  {name:'周易', cat:'经', school:'易学', meta:'周 · 姬昌（文王）等', desc:'群经之首，论述阴阳变化与六十四卦，是儒家与道家共同的思想源头。含《经》上下与《十翼》，以卦象推演天道人事。', quote:'天行健，君子以自强不息。', core:['阴阳','变易','三才','卦象'], url:'https://so.gushiwen.cn/guwen/book_466738A5E3EF.aspx', excerpts:[
    {title:'乾卦第一', source:'乾：元亨利贞。\n《象》曰：天行健，君子以自强不息。', translation:'乾卦象征天：创始、通达、适宜、正固。天道运行刚健不息，君子应效法天道自强不息。'},
    {title:'坤卦第二', source:'坤：元亨，利牝马之贞。君子有攸往，先迷后得主，利。\n《象》曰：地势坤，君子以厚德载物。', translation:'坤卦象征地：创始、通达，像母马一样柔顺守正。大地宽厚和顺，君子应效法大地以厚德包容万物。'}
  ]},
  {name:'尚书', cat:'经', school:'史书', meta:'上古至周 · 多方编订', desc:'上古历史文献汇编，记帝王诰命与政事，为五经之一。', quote:'满招损，谦受益。', core:['典谟训诰','政事','德治'], url:'https://so.gushiwen.cn/guwen/book_1617A0B158B6.aspx'},
  {name:'诗经', cat:'经', school:'诗文', meta:'西周至春秋 · 佚名汇编', desc:'我国最早的诗歌总集，风雅颂三百零五篇，反映周代社会生活。', quote:'关关雎鸠，在河之洲。窈窕淑女，君子好逑。', core:['风雅颂','赋比兴','兴观群怨'], url:'https://so.gushiwen.cn/guwen/book_11.aspx', excerpts:[
    {title:'国风·周南·关雎', source:'关关雎鸠，在河之洲。窈窕淑女，君子好逑。\n参差荇菜，左右流之。窈窕淑女，寤寐求之。', translation:'关关鸣叫的雎鸠鸟，在河中小洲上。文静美丽的好姑娘，是君子理想的配偶。长短不齐的荇菜，左右摘取。文静美丽的好姑娘，日夜思念追求她。'},
    {title:'小雅·采薇', source:'昔我往矣，杨柳依依。今我来思，雨雪霏霏。\n行道迟迟，载渴载饥。我心伤悲，莫知我哀！', translation:'回想当初出征时，杨柳依依随风飘。如今归来路途中，大雪纷纷满天飞。道路泥泞走得慢，又渴又饥真劳累。我的心中充满伤悲，没有人知道我的哀痛！'}
  ]},
  {name:'周礼', cat:'经', school:'礼学', meta:'战国 · 托名周公', desc:'记载周代官制与礼法，分天地春夏秋冬六官，为三礼之首。', quote:'以祀礼教敬，以阳礼教让，以昏礼教亲。', core:['六官','礼制','官制']},
  {name:'礼记', cat:'经', school:'礼学', meta:'西汉 · 戴圣编', desc:'秦汉以前礼制与儒家礼学思想的汇编，含《大学》《中庸》。', quote:'玉不琢，不成器；人不学，不知道。', core:['礼教','修身','精义']},
  {name:'春秋左传', cat:'经', school:'史书', meta:'春秋 · 左丘明', desc:'以《春秋》为纲的编年史，详记各国政治军事外交，文辞精炼。', quote:'多行不义，必自毙。', core:['编年','战争','辞令']},
  {name:'论语', cat:'经', school:'儒家', meta:'春秋 · 孔子弟子及再传弟子', desc:'记录孔子及其弟子言行的语录体著作，儒家思想核心。', quote:'学而时习之，不亦说乎？有朋自远方来，不亦乐乎？', core:['仁','礼','克己','中庸'], url:'https://so.gushiwen.cn/guwen/book_33.aspx', excerpts:[
    {title:'学而篇第一', source:'子曰："学而时习之，不亦说乎？有朋自远方来，不亦乐乎？人不知而不愠，不亦君子乎？"\n曾子曰："吾日三省吾身：为人谋而不忠乎？与朋友交而不信乎？传不习乎？"', translation:'孔子说："学习并时常温习，不是很快乐吗？有朋友从远方来，不是很高兴吗？别人不了解我而我不生气，不是君子吗？"\n曾子说："我每天多次反省自己：替人办事是否尽心？与朋友交往是否守信？老师传授的知识是否复习了？"'},
    {title:'为政篇第二', source:'子曰："温故而知新，可以为师矣。"\n子曰："学而不思则罔，思而不学则殆。"', translation:'孔子说："温习旧知识而能从中悟出新见解，就可以做老师了。"\n孔子说："只学习不思考就会迷茫，只思考不学习就会陷入困境。"'}
  ]},
  {name:'孟子', cat:'经', school:'儒家', meta:'战国 · 孟轲', desc:'发扬孔子仁学，主张性善与仁政，气势磅礴。', quote:'富贵不能淫，贫贱不能移，威武不能屈。此之谓大丈夫。', core:['性善','仁政','养气'], url:'https://so.gushiwen.cn/guwen/book_34.aspx', excerpts:[
    {title:'告子上·鱼我所欲也', source:'鱼，我所欲也；熊掌，亦我所欲也。二者不可得兼，舍鱼而取熊掌者也。生，亦我所欲也；义，亦我所欲也。二者不可得兼，舍生而取义者也。', translation:'鱼是我想要的，熊掌也是我想要的。如果不能同时得到，我就舍弃鱼而选取熊掌。生命是我想要的，道义也是我想要的。如果不能同时得到，我就舍弃生命而选取道义。'},
    {title:'生于忧患死于安乐', source:'故天将降大任于是人也，必先苦其心志，劳其筋骨，饿其体肤，空乏其身，行拂乱其所为，所以动心忍性，曾益其所不能。', translation:'所以上天将要把重大责任降临给这个人时，一定先使他内心痛苦、筋骨劳累、身体饥饿、穷困匮乏，使他做事总不顺利，用这些来激励他的心志、坚韧他的性格，增加他不具备的才能。'}
  ]},
  {name:'大学', cat:'经', school:'儒家', meta:'战国 · 曾参', desc:'三纲八目，讲明修身齐家治国平天下之序，为四书之一。', quote:'大学之道，在明明德，在亲民，在止于至善。', core:['三纲','八目','修身']},
  {name:'中庸', cat:'经', school:'儒家', meta:'战国 · 子思', desc:'阐发中庸之道，不偏不倚、执两用中，儒家心法。', quote:'喜怒哀乐之未发，谓之中；发而皆中节，谓之和。', core:['中和','诚明','执两用中']},
  {name:'孝经', cat:'经', school:'儒家', meta:'春秋 · 曾参（传）', desc:'论孝道为德之本，自天子至庶人各有孝之标准，影响深远。', quote:'夫孝，德之本也，教之所由生也。', core:['孝道','根本','教化']},

  // ===== 史部（历史地理）=====
  {name:'史记', cat:'史', school:'正史', meta:'西汉 · 司马迁', desc:'我国第一部纪传体通史，上起黄帝下至汉武帝，含本纪世家列传书表。', quote:'人固有一死，或重于泰山，或轻于鸿毛。', core:['纪传体','通史','究天人之际'], url:'https://so.gushiwen.cn/guwen/book_3.aspx', excerpts:[
    {title:'太史公自序', source:'究天人之际，通古今之变，成一家之言。\n人固有一死，或重于泰山，或轻于鸿毛，用之所趋异也。', translation:'探究天道与人事之间的关系，通晓古今历史变化的规律，形成自己独特的学说。人总有一死，有的人死得比泰山还重，有的人死得比鸿毛还轻，这是因为他们的追求不同。'}
  ]},
  {name:'资治通鉴', cat:'史', school:'编年', meta:'北宋 · 司马光', desc:'编年体通史巨著，上起周威烈王下至五代，专论历代治乱兴衰。', quote:'兼听则明，偏信则暗。', core:['编年','治乱','资治']},
  {name:'三国志', cat:'史', school:'正史', meta:'西晋 · 陈寿', desc:'纪传体断代史，记魏蜀吴三国鼎立史事，文笔简洁。', quote:'勿以恶小而为之，勿以善小而不为。', core:['三国','纪传','鼎立']},
  {name:'战国策', cat:'史', school:'史书', meta:'西汉 · 刘向编', desc:'记战国纵横家策谋言论，文辞犀利，长于论辩。', quote:'前事之不忘，后事之师。', core:['纵横','策谋','论辩']},
  {name:'汉书', cat:'史', school:'正史', meta:'东汉 · 班固', desc:'我国第一部纪传体断代史，记西汉一朝典章制度与人物事迹。', quote:'明者防祸于未萌，智者图患于将来。', core:['断代','制度','典雅']},

  // ===== 子部（诸子百家）=====
  {name:'道德经', cat:'子', school:'道家', meta:'春秋 · 老子', desc:'道家根本经典，五千言阐发道法自然、无为而治的哲理。', quote:'道可道，非常道；名可名，非常名。', core:['道法自然','无为','上善若水'], url:'https://so.gushiwen.cn/guwen/book_1.aspx', excerpts:[
    {title:'第一章', source:'道可道，非常道；名可名，非常名。无名天地之始，有名万物之母。故常无欲，以观其妙；常有欲，以观其徼。此两者同出而异名，同谓之玄，玄之又玄，众妙之门。', translation:'可以用语言表达的"道"，就不是永恒的道；可以用名称定义的"名"，就不是永恒的名。无是天地的本始，有是万物的根源。常从"无"中体察道的奥妙，常从"有"中体察道的端倪。'},
    {title:'第八章', source:'上善若水。水善利万物而不争，处众人之所恶，故几于道。居善地，心善渊，与善仁，言善信，政善治，事善能，动善时。夫唯不争，故无尤。', translation:'最高的善就像水一样。水善于滋润万物而不与万物相争，停留在众人都不喜欢的地方，所以最接近于"道"。'},
    {title:'第二十五章', source:'人法地，地法天，天法道，道法自然。', translation:'人效法地，地效法天，天效法道，道效法自然。'}
  ]},
  {name:'庄子', cat:'子', school:'道家', meta:'战国 · 庄周', desc:'道家经典，以寓言阐发逍遥齐物之旨，文笔汪洋恣肆。', quote:'天地与我并生，而万物与我为一。', core:['逍遥','齐物','养生','寓言'], url:'https://so.gushiwen.cn/guwen/book_12.aspx', excerpts:[
    {title:'逍遥游', source:'北冥有鱼，其名为鲲。鲲之大，不知其几千里也。化而为鸟，其名为鹏。鹏之背，不知其几千里也。怒而飞，其翼若垂天之云。', translation:'北海有一条鱼，它的名字叫鲲。鲲的巨大，不知道有几千里。变化成为鸟，它的名字叫鹏。鹏的脊背，不知道有几千里。当它奋起而飞时，展开的双翅就像天边的云彩。'},
    {title:'齐物论', source:'天地与我并生，而万物与我为一。', translation:'天地与我一同存在，万物与我合为一体。'}
  ]},
  {name:'列子', cat:'子', school:'道家', meta:'战国 · 列御寇', desc:'道家著作，多寓言传说，以冲虚自然为宗旨。', quote:'圣人以心导耳目，小人以耳目导心。', core:['冲虚','寓言','自然']},
  {name:'孙子兵法', cat:'子', school:'兵家', meta:'春秋 · 孙武', desc:'世界最早的军事谋略经典，十三篇论胜负之道。', quote:'知己知彼，百战不殆。', core:['知己知彼','奇正','虚实'], url:'https://so.gushiwen.cn/guwen/book_15.aspx', excerpts:[
    {title:'始计篇第一', source:'兵者，国之大事，死生之地，存亡之道，不可不察也。\n故经之以五事，校之以计而索其情：一曰道，二曰天，三曰地，四曰将，五曰法。', translation:'战争是国家大事，关乎军民生死和国家存亡，不可不认真考察。要从五个方面分析比较：一是道义，二是天时，三是地利，四是将领，五是法制。'},
    {title:'谋攻篇第三', source:'知彼知己者，百战不殆；不知彼而知己，一胜一负；不知彼不知己，每战必殆。', translation:'了解敌人又了解自己，百战都不会失败；不了解敌人而了解自己，胜败各半；既不了解敌人也不了解自己，每次都会失败。'}
  ]},
  {name:'韩非子', cat:'子', school:'法家', meta:'战国 · 韩非', desc:'法家集大成之作，主张法势术相结合以治国。', quote:'刑过不避大臣，赏善不遗匹夫。', core:['法治','势术','赏罚'], url:'https://so.gushiwen.cn/guwen/book_23.aspx', excerpts:[
    {title:'五蠹', source:'世异则事异，事异则备变。是以圣人不期修古，不法常可，论世之事，因为之备。', translation:'时代不同了，事情就会变化；事情变化了，措施就要相应改变。所以圣人不期望遵循古道，不效法成规，而是研究当代的情况，据此制定相应的措施。'}
  ]},
  {name:'墨子', cat:'子', school:'墨家', meta:'战国 · 墨翟', desc:'墨家经典，主张兼爱非攻尚贤尚同节用。', quote:'兼相爱，交相利。', core:['兼爱','非攻','尚贤']},
  {name:'荀子', cat:'子', school:'儒家', meta:'战国 · 荀况', desc:'儒家后世大儒，主性恶、隆礼重法，为法家思想源头。', quote:'不积跬步，无以至千里；不积小流，无以成江海。', core:['性恶','隆礼','劝学'], url:'https://so.gushiwen.cn/guwen/book_54.aspx', excerpts:[
    {title:'劝学篇', source:'青，取之于蓝，而青于蓝；冰，水为之，而寒于水。\n学不可以已。\n不积跬步，无以至千里；不积小流，无以成江海。', translation:'靛青是从蓝草中提取的，却比蓝草更青；冰是由水凝结成的，却比水更寒冷。学习不可以停止。不半步半步地积累，就无法到达千里之外；不汇集细小的水流，就无法形成江海。'}
  ]},
  {name:'鬼谷子', cat:'子', school:'纵横家', meta:'战国 · 鬼谷子', desc:'纵横家经典，论捭阖术、揣摩权变之道。', quote:'捭之者，开也，言也，阳也；阖之者，闭也，默也，阴也。', core:['捭阖','揣摩','权变']},
  {name:'黄帝内经', cat:'子', school:'医家', meta:'战国至汉 · 托名黄帝', desc:'中医理论奠基之作，论阴阳五行、藏象经络与养生。', quote:'上工治未病，不治已病。', core:['阴阳五行','藏象','治未病']},
  {name:'管子', cat:'子', school:'法家', meta:'战国 · 管仲（托名）', desc:'融汇道法儒的治世之作，论经济军事与治国方略。', quote:'仓廪实则知礼节，衣食足则知荣辱。', core:['富国','轻重','牧民']},

  // ===== 集部（文学总集）=====
  {name:'楚辞', cat:'集', school:'辞赋', meta:'战国 · 屈原等', desc:'我国浪漫主义文学源头，以屈原《离骚》为代表，香草美人托物言志。', quote:'路漫漫其修远兮，吾将上下而求索。', core:['骚体','香草美人','浪漫'], url:'https://so.gushiwen.cn/guwen/book_10.aspx', excerpts:[
    {title:'离骚', source:'长太息以掩涕兮，哀民生之多艰。\n路漫漫其修远兮，吾将上下而求索。', translation:'我长叹一声掩面流泪，哀叹人民的生活如此艰难。前方的道路漫长而遥远，我将上天下地去追寻真理。'},
    {title:'九章·橘颂', source:'后皇嘉树，橘徕服兮。受命不迁，生南国兮。\n深固难徙，更壹志兮。', translation:'天地间美好的橘树，生来就适应这片土地。禀受天命不可迁移，生长在南方。根深蒂固难以迁徙，更显专一的意志。'}
  ]},
  {name:'文心雕龙', cat:'集', school:'文论', meta:'南朝梁 · 刘勰', desc:'我国第一部系统的文学理论专著，论述文章体式与创作原理。', quote:'操千曲而后晓声，观千剑而后识器。', core:['文道','体式','风骨']},
  {name:'唐诗三百首', cat:'集', school:'诗歌', meta:'清 · 蘅塘退士编', desc:'最通行的唐诗选本，选七十七家诗三百一十余首。', quote:'海上生明月，天涯共此时。', core:['唐诗','格律','各体兼备']},
  {name:'左传选读', cat:'集', school:'散文', meta:'清 · 吴楚材编', desc:'《古文观止》中精选春秋左传名篇，叙事精炼、辞令优美。', quote:'一鼓作气，再而衰，三而竭。', core:['叙事','辞令','战事']},
];
// 部类配色与四部分类标签
const BOOK_CAT = {
  '经': { label:'经部', color:'#9c2b2b' },
  '史': { label:'史部', color:'#3f7368' },
  '子': { label:'子部', color:'#7a5c2e' },
  '集': { label:'集部', color:'#4a6fa5' }
};
// 收藏状态（持久化于 localStorage）
const BOOK_STATUS = {
  reading:   { label:'在读', color:'#b0742f' },
  read:      { label:'已读', color:'#3f7368' },
  collected: { label:'藏书', color:'#9c2b2b' }
};
function loadBookStatus(){
  try { return JSON.parse(localStorage.getItem('claw_book_status_v1') || '{}'); }
  catch (e) { return {}; }
}
function saveBookStatus(map){
  try { localStorage.setItem('claw_book_status_v1', JSON.stringify(map)); } catch (e) {}
}
let booksFilter = 'all';
let booksQuery = '';
let booksSelected = null;

/* ===================================================================
 * 八字排盘
 * =================================================================== */
function hourBranch(h){ if (h === 23) return 0; return Math.floor((h + 1) / 2); }
const DAY_STEM_ZI = {甲:0,己:0,乙:2,庚:2,丙:4,辛:4,丁:6,壬:6,戊:8,癸:8};
const YANG_GAN = new Set(['甲','丙','戊','庚','壬']);

/* ---------- 地支藏干（本气）与十神 ---------- */
const HIDDEN = {
  '子':['癸'], '丑':['己','辛','癸'], '寅':['甲','丙','戊'], '卯':['乙'],
  '辰':['戊','乙','癸'], '巳':['丙','庚','戊'], '午':['丁','己'], '未':['己','丁','乙'],
  '申':['庚','壬','戊'], '酉':['辛'], '戌':['戊','辛','丁'], '亥':['壬','甲']
};
const HIDDEN_W = {0:0.6, 1:0.3, 2:0.1}; // 地支藏干权重：本气 / 中气 / 余气
const WX_SHENG = {wood:'fire',fire:'earth',earth:'metal',metal:'water',water:'wood'}; // A生B
const WX_KE = {wood:'earth',earth:'water',water:'fire',fire:'metal',metal:'wood'};     // A克B
function wuXingProducing(t){ for (const k in WX_SHENG) if (WX_SHENG[k]===t) return k; } // 生t者
function wuXingControlling(t){ for (const k in WX_KE) if (WX_KE[k]===t) return k; }      // 克t者
function isYangGan(g){ return YANG_GAN.has(g); }

// 十神：以日干 dm（五行 dmWx）看他干/地支本气 other（五行 otherWx）
function shiShen(dm, dmWx, other, otherWx){
  if (otherWx === dmWx) return isYangGan(dm)===isYangGan(other) ? '比肩' : '劫财';
  if (WX_SHENG[dmWx] === otherWx) return isYangGan(dm)===isYangGan(other) ? '食神' : '伤官';
  if (WX_SHENG[otherWx] === dmWx) return isYangGan(dm)===isYangGan(other) ? '偏印' : '正印';
  if (WX_KE[dmWx] === otherWx) return isYangGan(dm)===isYangGan(other) ? '偏财' : '正财';
  if (WX_KE[otherWx] === dmWx) return isYangGan(dm)===isYangGan(other) ? '七杀' : '正官';
  return '';
}
function pillarTG(dm, dmWx, gz){
  return {
    gan: shiShen(dm, dmWx, gz[0], GAN_WX[gz[0]]),
    zhi: shiShen(dm, dmWx, HIDDEN[gz[1]][0], GAN_WX[HIDDEN[gz[1]][0]])
  };
}
function ganScore(dmWx, w){
  if (w === dmWx) return 1;                 // 比劫
  if (WX_SHENG[w] === dmWx) return 1;       // 印（生我）
  if (WX_SHENG[dmWx] === w) return -0.5;    // 食伤（我生）
  if (WX_KE[dmWx] === w) return -0.5;       // 财（我克）
  if (WX_KE[w] === dmWx) return -1;         // 官杀（克我）
  return 0;
}
function strengthScore(dmWx, P){
  let s = 1; // 日主自身
  ['year','month','hour'].forEach(p=>{ s += ganScore(dmWx, GAN_WX[P[p][0]]); });
  const pw = {year:1, month:2, day:1, hour:1}; // 月令（月支本气）权重加倍
  // P1-2：月令被冲则减力（月支与年/日/时支相冲，月令失令）
  const monthZhi = P.month[1];
  const monthChonged = [P.year[1],P.day[1],P.hour[1]].some(z => AD_CHONG.some(pr => pr.includes(monthZhi) && pr.includes(z)));
  if (monthChonged) pw.month = 1; // 月令被冲，权重减半
  // 地支取全部藏干并按本气/中气/余气加权（P0-2：原先只取本气，会漏算中余气）
  ['year','month','day','hour'].forEach(p=>{
    const hid = HIDDEN[P[p][1]] || [];
    const base = pw[p] * 0.5;
    hid.forEach((g, i) => { s += ganScore(dmWx, GAN_WX[g]) * base * (HIDDEN_W[i] || 0); });
  });
  // P1-2：三合/三会成局（含日主五行）则加力
  const dmZhis = [P.year[1],P.month[1],P.day[1],P.hour[1]];
  if (AD_SANHE[dmWx] && AD_SANHE[dmWx].every(z=>dmZhis.includes(z))) s += 1.0;
  if (AD_SANHUI[dmWx] && AD_SANHUI[dmWx].every(z=>dmZhis.includes(z))) s += 1.5;
  return s;
}
// 特殊格局（专旺 / 从格）识别 + 主喜忌取值。必须在 strengthScore 之后、所有断语之前调用，
// 否则大运 / 流年 / 财运 / 事业 / 婚姻的吉凶会整体算反（P0-1）。
function AD_resolveXiJi(P, dayStem, dmWx, score){
  const yin = wuXingProducing(dmWx), shang = WX_SHENG[dmWx], cai = WX_KE[dmWx], guan = wuXingControlling(dmWx);
  let pattern = 'normal', congType = '';
  // 四柱天干（含日主）：用于专旺判定（日主自身即比肩，计入「比劫印林立」）
  const _gans = [P.year[0], P.month[0], P.day[0], P.hour[0]];
  const _ss = _gans.map(g => shiShen(dayStem, dmWx, g, GAN_WX[g]));
  const _bx = _ss.filter(s=>s==='比肩'||s==='劫财').length;
  const _yin = _ss.filter(s=>s==='正印'||s==='偏印').length;
  const _guan = _ss.filter(s=>s==='正官'||s==='七杀').length;
  // 日主以外的三天干：用于从格判定（日主自身恒为比肩，若计入则「从格」永不可触发）
  const _oth = [P.year[0], P.month[0], P.hour[0]];
  const _ssO = _oth.map(g => shiShen(dayStem, dmWx, g, GAN_WX[g]));
  const _bxO = _ssO.filter(s=>s==='比肩'||s==='劫财').length;
  const _yinO = _ssO.filter(s=>s==='正印'||s==='偏印').length;
  // 从格须日主在地支（本/中/余气）中无任何印比之根，否则为假从、仍按偏弱论（P0-2 后中余气参与，此检查必不可少）
  let _hasRoot = false;
  [P.year[1],P.month[1],P.day[1],P.hour[1]].forEach(z=>{
    (HIDDEN[z]||[]).forEach(g=>{ const s = shiShen(dayStem, dmWx, g, GAN_WX[g]); if (s==='正印'||s==='偏印'||s==='比肩'||s==='劫财') _hasRoot = true; });
  });
  if ((_bx + _yin) >= 3 && _guan === 0 && score >= 4.5){

    pattern = 'zhuanwang';
  } else if (score < 2 && _bxO === 0 && _yinO === 0 && !_hasRoot){
    pattern = 'cong';
    if (_ssO.includes('正财')||_ssO.includes('偏财')) congType = 'cong_cai';
    else if (_ssO.includes('正官')||_ssO.includes('七杀')) congType = 'cong_sha';
    else if (_ssO.includes('食神')||_ssO.includes('伤官')) congType = 'cong_er';
    else congType = 'cong_shi';
  }
  let xi, ji;
  if (pattern === 'zhuanwang'){
    xi = [dmWx, yin];            // 专旺：喜比劫、印绶，顺其旺势
    ji = [cai, guan, shang];     // 忌财、官杀、食伤（克泄耗激怒旺神）
  } else if (pattern === 'cong'){
    if (congType === 'cong_cai') xi = [cai];
    else if (congType === 'cong_sha') xi = [guan];
    else if (congType === 'cong_er') xi = [shang];
    else xi = [cai, guan, shang]; // 从势：喜所从之旺神
    ji = [yin, dmWx];            // 忌印、比劫（扶身则假从破格）
  } else {
    const strong = score >= 3.5;
    const mid = score >= 2 && score < 3.5;
    if (mid){
      xi = [yin, dmWx, cai, guan, shang]; // 中和：日主不偏，喜忌宽泛，随大运流年而取
      ji = [];
    } else if (strong){
      xi = [cai, guan, shang]; ji = [yin, dmWx];
    } else {
      xi = [yin, dmWx]; ji = [cai, guan, shang];
    }
  }
  return { pattern, congType, xi, ji, xiNames: xi.map(w=>WX_NAME[w]), jiNames: ji.map(w=>WX_NAME[w]) };
}
// P1-1：将调候/通关/病药整合进主喜忌（仅 normal 格局；专旺/从 成格喜忌不可被覆盖）
function AD_comprehensiveXiJi(resolved, wx, monthZhi){
  if (resolved.pattern !== 'normal') return { xi: resolved.xi, ji: resolved.ji, tiaoWx: '', added: [] };
  const xiSet = new Set(resolved.xi), jiSet = new Set(resolved.ji), added = [];
  // 调候：寒局需火、燥局需水，调候为急，即便扶抑原本为忌亦转喜
  let tiaoWx = '';
  if (['亥','子','丑'].includes(monthZhi)) tiaoWx = 'fire';
  else if (['巳','午','未'].includes(monthZhi)) tiaoWx = 'water';
  if (tiaoWx){
    if (jiSet.has(tiaoWx)) jiSet.delete(tiaoWx);
    if (!xiSet.has(tiaoWx)){ xiSet.add(tiaoWx); added.push(tiaoWx); }
  }
  // 通关：两五行交战，以居中五行搭桥
  const strong2 = Object.keys(wx).filter(w=>wx[w]>=3);
  if (strong2.length>=2){
    const pair = [strong2[0], strong2[1]];
    const bridge = {'wood|fire':'earth','fire|earth':'metal','earth|metal':'water','metal|water':'wood','water|wood':'fire','wood|metal':'fire','fire|water':'wood','earth|water':'metal','metal|wood':'water','water|earth':'wood'}[pair.sort().join('|')];
    if (bridge){ if (jiSet.has(bridge)) jiSet.delete(bridge); if (!xiSet.has(bridge)){ xiSet.add(bridge); added.push(bridge); } }
  }
  // 病药：最旺五行为病，克之者为药
  const maxWx = Object.keys(wx).reduce((a,b)=> wx[a]>=wx[b]?a:b);
  const ke5 = {wood:'metal',fire:'water',earth:'wood',metal:'fire',water:'earth'};
  const yao = ke5[maxWx];
  if (yao){ if (jiSet.has(yao)) jiSet.delete(yao); if (!xiSet.has(yao)){ xiSet.add(yao); added.push(yao); } }
  return { xi: Array.from(xiSet), ji: Array.from(jiSet), tiaoWx, added };
}
const DM_TRAIT = {
  '甲':'甲木参天，正直仁厚，有上进心与领导欲，重情义而有时刚直。',
  '乙':'乙木如藤，柔韧灵巧，适应力强，心思细腻，外柔内刚。',
  '丙':'丙火太阳，热情开朗，光明磊落，富有感染力，然易急躁。',
  '丁':'丁火灯烛，温润专注，外冷内热，思虑缜密，富有恒心。',
  '戊':'戊土高山，厚重诚信，沉稳包容，责任心强，然略显固执。',
  '己':'己土田园，温润宽厚，务实细腻，善于协调，包容有耐心。',
  '庚':'庚金刀剑，刚毅果决，重义气有魄力，不畏艰难，有时过刚。',
  '辛':'辛金珠玉，精致聪慧，审美独到，心思灵敏，外柔内刚。',
  '壬':'壬水江河，豁达聪慧，胸襟开阔，善变通，富有才智与行动力。',
  '癸':'癸水雨露，聪敏内秀，沉静柔和，感知力强，善蓄积谋划。'
};
const TEN_GOD_TRAIT = {
  '正官':'守规矩、责任心强，宜公职','七杀':'魄力决断，敢闯敢拼','正印':'仁慈好学，得长辈荫助',
  '偏印':'思虑独到处，善钻研','食神':'温和有才艺，懂得生活','伤官':'聪明外露，富创意才情',
  '正财':'踏实务实，善于理财','偏财':'交际灵活，偏财机遇多'
};
function dominantTenGod(tg){
  const all = [tg.year.gan,tg.year.zhi,tg.month.gan,tg.month.zhi,tg.day.zhi,tg.hour.gan,tg.hour.zhi];
  const cnt = {};
  all.forEach(s=>{ if (s && s!=='比肩' && s!=='劫财') cnt[s]=(cnt[s]||0)+1; });
  let best=null, n=0;
  for (const k in cnt) if (cnt[k]>n){ n=cnt[k]; best=k; }
  return best;
}
// 大运批断：依据大运干支的五行与日主十神关系，结合喜忌给出该步大运的概括论断
function dayunPiDuan(dayMaster, dmWx, gz, isXi, isJi, xiNames, jiNames){
  const gw = gz[0], zw = gz[1];
  const gwWx = GAN_WX[gw], zwBen = HIDDEN[zw][0], zwWx = GAN_WX[zwBen];
  const gwSS = shiShen(dayMaster, dmWx, gw, gwWx);
  const zwSS = shiShen(dayMaster, dmWx, zwBen, zwWx);
  let s = `大运「${gz}」：天干 ${gw}（${WX_NAME[gwWx]}）为日主${dayMaster}之${gwSS}`;
  s += zwSS ? `，地支 ${zw} 本气 ${zwBen}（${WX_NAME[zwWx]}）为日主之${zwSS}` : `，地支 ${zw} 本气 ${zwBen}（${WX_NAME[zwWx]}）`;
  s += '。';
  if (isXi) s += `干支多系喜用（${xiNames.join('、')}），此运用神得力，宜积极进取、把握机遇，事业财运多有进益，利于发展。`;
  else if (isJi) s += `干支多犯忌神（${jiNames.join('、')}），此运宜守不宜攻，凡事谨慎低调，注意健康与人际，以稳为安。`;
  else s += `干支中和，此运平顺为主，宜稳扎稳打、积累实力，静待时机。`;
  return s;
}
// 流年 干支（以立春为界的年柱，与 calendar 库 1900–2100 内结果一致，且不受库的数据范围限制）
function yearGanZhi(yr){
  const g = ((yr - 4) % 10 + 10) % 10;
  const z = ((yr - 4) % 12 + 12) % 12;
  return STEMS[g] + BRANCHES[z];
}
// 当前（或指定年份）流年批注：依据流年干支的五行与日主十神关系，结合喜忌给出该年详细论断
function liuNianPiDuan(dayMaster, dmWx, gz, xiNames, jiNames, year, interact){
  const gw = gz[0], zw = gz[1];
  const gwWx = GAN_WX[gw], zwBen = HIDDEN[zw][0], zwWx = GAN_WX[zwBen];
  const gwSS = shiShen(dayMaster, dmWx, gw, gwWx);
  const zwSS = shiShen(dayMaster, dmWx, zwBen, zwWx);
  const curYear = year || new Date().getFullYear();
  let s = `流年「${gz}」（${curYear}年）：天干 ${gw}（${WX_NAME[gwWx]}）为日主${dayMaster}之${gwSS}`;
  s += zwSS ? `，地支 ${zw} 本气 ${zwBen}（${WX_NAME[zwWx]}）为日主之${zwSS}` : `，地支 ${zw} 本气 ${zwBen}（${WX_NAME[zwWx]}）`;
  s += '。';
  const gwXi = xiNames.includes(WX_NAME[gwWx]), zwXi = xiNames.includes(WX_NAME[zwWx]);
  const gwJi = jiNames.includes(WX_NAME[gwWx]), zwJi = jiNames.includes(WX_NAME[zwWx]);
  if (gwXi && zwXi) s += `干支皆系喜用（${xiNames.join('、')}），此年机遇良多，宜积极把握、顺势进取，谋事易成。`;
  else if (gwXi || zwXi) s += `干支见喜用（${xiNames.join('、')}），此年多现利好，顺势而为可获进益。`;
  else if (gwJi && zwJi) s += `干支皆犯忌神（${jiNames.join('、')}），此年宜守不宜攻，凡事谨慎、低调处事，注意健康与人际。`;
  else if (gwJi || zwJi) s += `干支见忌神（${jiNames.join('、')}），此年多有波折，宜稳守、凡事多思量。`;
  else s += `干支中和，此年平顺为主，宜稳扎稳打、积累实力，静待时机。`;
  if (interact) s += ' ' + interact; // P2-1：并入流年刑冲合害
  return s;
}
// 真平太阳时差（近似，单位：分钟）
/* ---------- 袁天罡称骨（骨重，单位：钱；1两=10钱） ---------- */
const CHENGU_YEAR = {
  '甲子':12,'乙丑':9,'丙寅':6,'丁卯':7,'戊辰':12,'己巳':5,'庚午':7,'辛未':5,'壬申':7,'癸酉':8,
  '甲戌':15,'乙亥':9,'丙子':7,'丁丑':8,'戊寅':8,'己卯':9,'庚辰':12,'辛巳':6,'壬午':8,'癸未':7,
  '甲申':5,'乙酉':15,'丙戌':6,'丁亥':16,'戊子':15,'己丑':7,'庚寅':9,'辛卯':12,'壬辰':10,'癸巳':7,
  '甲午':15,'乙未':6,'丙申':5,'丁酉':14,'戊戌':14,'己亥':9,'庚子':7,'辛丑':8,'壬寅':9,'癸卯':12,
  '甲辰':18,'乙巳':7,'丙午':13,'丁未':5,'戊申':14,'己酉':15,'庚戌':9,'辛亥':17,'壬子':7,'癸丑':7,
  '甲寅':12,'乙卯':19,'丙辰':8,'丁巳':6,'戊午':10,'己未':6,'庚申':8,'辛酉':16,'壬戌':10,'癸亥':6
};
// 正月..腊月（农历月序 1-12）
const CHENGU_MONTH = [6,7,18,9,5,16,9,15,18,8,9,5];
// 初一..三十（农历日序 1-30）
const CHENGU_DAY = [5,10,8,15,16,15,8,16,8,16,9,17,8,17,10,8,9,18,5,15,10,9,8,9,15,18,7,8,16,6];
// 子丑寅卯辰巳午未申酉戌亥（时辰序 0-11）
const CHENGU_HOUR = [16,6,7,10,9,16,10,8,8,9,6,6];
const CHENGU_POEM = {
  21:'一生衣禄总无周，作事遭成又一休。祖业家财难靠托，奔波劳碌度春秋。',
  22:'身寒骨冷苦伶仃，此命推来行乞人。劳劳碌碌无度日，终年打拱过平生。',
  23:'此命推来骨格轻，求谋作事事难成。妻儿兄弟应难许，别处他乡度一生。',
  24:'此命推来福禄无，门庭困苦总难荣。六亲骨肉皆无靠，流到他乡作老翁。',
  25:'此命推来祖业微，门庭营度似稀奇。六亲骨肉如冰炭，一世勤劳自把持。',
  26:'平生衣禄苦中求，独自营谋事不休。离祖出门宜早计，晚来衣禄庶无忧。',
  27:'一生作事少商量，难靠祖宗作主张。独马单枪空做去，早年晚岁总无长。',
  28:'一生行事似飘蓬，祖宗根基不易成。骨肉亲缘空效力，早岁晚景似梦中。',
  29:'初年运限未曾亨，纵有功名不久长。富贵不能济贫苦，看看超过看如何。',
  30:'劳劳碌碌苦中求，东走西奔何日休。若问求财须有志，祖业难招可自由。',
  31:'忙忙碌碌苦中求，何日云开见日头。难得祖基家可立，中年衣食渐无忧。',
  32:'初年运蹇事难谋，渐有财源如水流。到得中年衣食旺，那时名利一齐收。',
  33:'早年做事事难成，百计徒劳枉费心。半世自如流水去，后来运到得黄金。',
  34:'此命福气果如何，僧道衣粮赖此身。门派修行亦安泰，富贵荣华比石崇。',
  35:'生平福量不周全，祖业根基觉少传。营事生涯宜守旧，时来衣食胜从前。',
  36:'不须劳碌过平生，独自成家福不轻。早有福星常照命，任君行去百般成。',
  37:'此命般般事不成，弟兄少力自孤行。虽然祖业须微有，来得明时去不明。',
  38:'一生骨肉最清高，早入黉门姓氏标。待到年将三十六，蓝衣脱去换红袍。',
  39:'此命终身运不通，劳劳作事尽皆空。苦心竭力成家计，到得那时在梦中。',
  40:'平生衣禄是绵长，件件心中自主张。前面风霜多受过，后来必定享安康。',
  41:'此命推来事不同，为人能干异凡庸。中年还有逍遥福，不比前时运未通。',
  42:'得宽怀处且宽怀，何用双眉皱不开。若使中年命运济，那时名利一齐来。',
  43:'为人心性最聪明，作事轩昂近贵人。衣禄一生天注定，不须劳碌是丰亨。',
  44:'万事由天莫苦求，须知福禄赖心修。当年财帛难如意，晚景欣然便不忧。',
  45:'名利推求竟若何，前番辛苦后奔波。命中难养男和女，骨肉扶持也不多。',
  46:'东西南北尽皆通，出姓移居更觉隆。衣禄无穷无数定，中年晚景一般同。',
  47:'此命推来喜气新，文昌文曲降凡尘。早年渐入黄门客，晚景荣华乐太平。',
  48:'初年运道未曾通，几许蹉跎命亦穷。兄弟六亲难可靠，一生事业晚来隆。',
  49:'此命推来福不轻，自成自立显门庭。从来富贵人钦敬，使婢差奴过一生。',
  50:'为利为名终日劳，中年福禄也多遭。老来自有喜讯至，得意荣华显六亲。',
  51:'一世荣华事事通，不须劳碌自亨通。兄弟叔侄皆如意，家业成时福禄宏。',
  52:'一世享通事事能，不须劳苦自然荣。宗族有光欣喜甚，家产丰盈自称心。',
  53:'此命推来福泽宏，兴家立业在其中。一生衣禄安排定，却是人间一富翁。',
  54:'此命推来厚且清，诗书满腹看功成。丰衣足食多安稳，正是人间有福人。',
  55:'走马扬鞭争利名，少年作事费筹论。一朝福禄源源至，富贵荣华显六亲。',
  56:'此命推来礼义通，一生福禄用无穷。甜酸苦辣皆尝过，滚滚财源稳且丰。',
  57:'福禄盈盈万事全，一生荣耀显双亲。名扬威震人争羡，此世逍遥宛似仙。',
  58:'平生衣食自然来，名利双全富贵偕。金玉满堂人口旺，荣华得意外人财。',
  59:'细推此命福非轻，富贵荣华孰与争。定主才高过人辈，文章振发显英名。',
  60:'一朝金榜快题名，显祖荣宗大其成。衣禄定然原裕足，田园财帛更丰盈。',
  61:'不作朝中金榜客，定为世上大英豪。聪明天赋经书熟，名显高科自是荣。',
  62:'此命生来福不穷，读书必定显亲宗。紫衣金带为卿相，富贵荣华孰与同。',
  63:'命主为官福禄长，得来富贵实非常。名题雁塔传金榜，大显门庭姓氏香。',
  64:'此命威权不可当，兵权柄印在北方。琵琶弹尽胡笳调，千里关山作远疆。',
  65:'此命推来福不轻，聪明出众达天庭。经书熟读文章显，定是朝廷作宰臣。',
  66:'此命生来福自宏，田园家业最高隆。平生衣禄盈丰足，一世荣华万事通。',
  67:'此命生来福自隆，平生家业亦兴隆。一生衣禄丰盈足，一世荣华万事通。',
  68:'富贵由天莫苦求，万金家计不须谋。十年饱暖多安稳，晚景逍遥更自由。',
  69:'君是人间福禄星，一生富贵众人钦。总然衣禄常丰足，也是门前有贵人。',
  70:'此命推来福不轻，不须愁虑苦劳心。一生天定衣禄盛，富贵荣华极品人。',
  71:'此命生成大不同，公侯卿相在其中。一生自有逍遥福，富贵荣华极品隆。',
  72:'此命推来天下奇，十世修来一品贵。天上紫微来照命，纵横富贵不须疑。'
};
function chengu(yearGZ, lMonth, lDay, brIdx){
  const y = CHENGU_YEAR[yearGZ] || 0;
  const m = CHENGU_MONTH[(lMonth - 1 + 12) % 12] || 0;
  const d = CHENGU_DAY[Math.min(Math.max(lDay, 1), 30) - 1] || 0;
  const h = CHENGU_HOUR[brIdx] || 0;
  const total = y + m + d + h;
  const liang = Math.floor(total / 10), qian = total % 10;
  const poem = CHENGU_POEM[total] || '此命骨重难得细批，然天命在人谋，积善修德、勤俭持身，自能转机安康。';
  return { year:y, month:m, day:d, hour:h, total, liang, qian, text:`${liang>0?liang+'两':''}${qian}钱`, poem };
}
// 统计某五行在四柱（天干 + 地支本气）出现次数
function countWxInBazi(wx, P){
  let n = 0;
  for (const k of ['year','month','day','hour']){
    if (GAN_WX[P[k][0]] === wx) n++;
    if (GAN_WX[HIDDEN[P[k][1]][0]] === wx) n++;
  }
  return n;
}
// 财运总趋势：以财星（日主所克）为纲，结合喜忌、食伤（生财之源）、十神主导
function wealthAnalysis(dayMaster, dmWx, caiWx, caiIsXi, xiNames, jiNames, P, strong, mid, dom, pattern){
  const caiN = countWxInBazi(caiWx, P);
  const shangWx = WX_SHENG[dmWx];
  const shangN = countWxInBazi(shangWx, P);
  const caiName = WX_NAME[caiWx];
  let s = `日主${dayMaster}（${WX_NAME[dmWx]}），财星为${caiName}（日主所克之五行）。`;
  s += caiIsXi
    ? '财星恰为喜用，主财源通畅、求财省力，理财与经营易见成效。'
    : '财星属忌神，求财较费心力，宜稳健务实，忌冒进与投机。';
  s += `命局财星（${caiName}）现 ${caiN} 处，食伤（生财之源）现 ${shangN} 处；`;
  if (caiN >= 2 && caiIsXi) s += '财星有力且得用，财运根基厚实，利于经商、投资或凭专业获利；';
  else if (caiN >= 2) s += '财星虽显却非喜用，多为过手之财，宜守成积累、量入为出；';
  else if (caiN === 1) s += '财星有根气，财运平稳，须待运年引动方显；';
  else s += '财星偏弱，宜靠技艺、职务与长期积累生财，不宜奢望横财。';
  if (shangN >= 1 && caiIsXi) s += '食伤生财，多凭才华、创意或技艺得财，亦利口碑与副业。';
  if (dom === '正财') s += '命局正财较显，主踏实工资与经营之财，量入为出渐能聚财。';
  else if (dom === '偏财') s += '命局偏财较显，多有意外之财与交际机遇，宜灵活把握。';
  let zsW;
  if (pattern === 'zhuanwang') zsW = '专旺成格，旺极宜顺，行喜用（比劫、印绶）之运则财源畅旺';
  else if (pattern === 'cong') zsW = '从格弃命相从，所从旺神（'+xiNames.join('、')+'）得地则财气自来，忌印比扶身破格';
  else if (mid) zsW = '命局中和，日主不偏，财星宜忌不显，随大运流年引动而取用，行运得力则财源渐进';
  else zsW = strong ? '身强足以担财，财来能守' : '身弱财旺须防为财所累，宜待身旺之运或合伙分担';
  s += `总势：${zsW}。`;
  return s;
}
// 工作事业：以官杀（事业权责）为凭、印星（学业靠山）为荫，结合喜忌与十神主导
function careerAnalysis(dayMaster, dmWx, guanWx, yinWx, guanIsXi, xiNames, jiNames, P, strong, mid, dom, pattern){
  const guanN = countWxInBazi(guanWx, P);
  const yinN = countWxInBazi(yinWx, P);
  const guanName = WX_NAME[guanWx];
  let s = `事业官运以官杀（${guanName}）为凭，印星（${WX_NAME[yinWx]}）为荫。`;
  s += guanIsXi
    ? '官杀为喜用，主有职务权责之缘，宜在体制、管理或专业岗位发展；'
    : '官杀非喜用，事业宜以技术实务立足，少涉权争；';
  s += `命局官杀现 ${guanN} 处，印星现 ${yinN} 处；`;
  if (guanN >= 2 && guanIsXi) s += '官杀得用，进取易得提拔，宜力争上游；';
  else if (yinN >= 2) s += '印星有力，多得长辈、学历、证书之助，宜钻研专业、厚积薄发；';
  else if (guanN >= 1) s += '官星有根，循序渐进可成，宜稳中求进；';
  else s += '官星偏弱，事业宜靠一技之长与持续积累，未必以职位论英雄。';
  if (dom === '正官') s += '正官格局，守规矩、责任心强，宜公职或大型企业；';
  else if (dom === '七杀') s += '七杀显达，魄力决断、敢闯敢拼，宜开拓型岗位；';
  else if (dom === '正印' || dom === '偏印') s += '印星较显，善学善思，宜文教、研究、技术类工作；';
  let zsC;
  if (pattern === 'zhuanwang') zsC = '专旺成格，旺极宜顺，行喜用（比劫、印绶）之运则事业宏开';
  else if (pattern === 'cong') zsC = '从格弃命相从，所从旺神（'+xiNames.join('、')+'）得地则权责自来，忌印比扶身破格';
  else if (mid) zsC = '命局中和，日主不偏，宜随大运流年而取用，行运得力则权责渐进、事业平顺';
  else zsC = strong ? '身强可任事，宜主动承担、拓展局面' : '身弱宜择稳健平台，发挥专长、借力成事';
  s += `工作事业总以${zsC}为宜。`;
  return s;
}

function equationOfTime(y, m, d){
  const doy = Math.floor((Date.UTC(y, m-1, d) - Date.UTC(y, 0, 0)) / 86400000);
  const B = 2*Math.PI*(doy-1)/365.25;
  return -7.659*Math.sin(B) + 9.863*Math.sin(2*B + 3.5932);
}
function fmtHM(h, mi){ return String(h).padStart(2,'0') + ':' + String(mi).padStart(2,'0'); }

/* ===================================================================
 * 八字排盘（含强弱 / 喜用神 / 十神 / 批断）
 * opts: { calType:'solar'|'lunar', trueSolar:bool, longitude:number, ziType:'modern'|'traditional' }
 * =================================================================== */
function computeBazi(y, m, d, h, mi, gender, opts){
  opts = opts || {};
  const calType = opts.calType === 'lunar' ? 'lunar' : 'solar';
  const trueSolar = !!opts.trueSolar;
  const longitude = (typeof opts.longitude === 'number' && !isNaN(opts.longitude)) ? opts.longitude : 116.4;
  const ziType = opts.ziType === 'traditional' ? 'traditional' : 'modern';

  const notes = [];
  let sy, sm, sd;
  if (calType === 'lunar'){
    const cv = calendar.lunar2solar(y, m, d, opts.isLeap === true);
    if (!cv || cv === -1) return { error: '农历日期超出范围或不存在（支持 1900–2100）' };
    sy = cv.cYear; sm = cv.cMonth; sd = cv.cDay;
    notes.push(`农历输入：${cv.gzYear}年 ${cv.IMonthCn}${cv.IDayCn}`);
  } else {
    sy = y; sm = m; sd = d;
  }

  let sh = h, smi = mi;
  if (trueSolar){
    const eot = equationOfTime(sy, sm, sd);
    const corr = 4*(longitude - 120) + eot;     // 每度 4 分钟
    let total = sh*60 + smi + corr;
    total = ((total % 1440) + 1440) % 1440;
    sh = Math.floor(total/60); smi = Math.round(total % 60);
    notes.push(`真太阳时校正：${fmtHM(h,mi)} → ${fmtHM(sh,smi)}（经度 ${longitude}°E）`);
  }

  // 早晚子时：夜子时（23–24）归次日之子时；早子时（0–1）归当日
  let dayShift = 0, useH = sh;
  if (ziType === 'traditional' && sh === 23){ dayShift = 1; useH = 0; notes.push('夜子时：23–24 时归次日之子时'); }
  else if (ziType === 'traditional' && sh === 0){ notes.push('早子时：0–1 时归当日之子时'); }

  const obj = calendar.solar2lunar(sy, sm, sd + dayShift);
  if (!obj || obj === -1) return { error: '日期超出范围（支持 1900–2100）' };
  const yearGZ = obj.gzYear, monthGZ = obj.gzMonth, dayGZ = obj.gzDay;
  const dayStem = dayGZ[0];
  const br = hourBranch(useH);
  const hrStem = (DAY_STEM_ZI[dayStem] + br) % 10;
  const hourGZ = STEMS[hrStem] + BRANCHES[br];

  // 五行统计（四柱八字共 8 个字 + 地支本气已用于强弱，这里仅展示天干地支表层）
  const wx = {wood:0,fire:0,earth:0,metal:0,water:0};
  [yearGZ,monthGZ,dayGZ,hourGZ].forEach(gz=>{
    wx[GAN_WX[gz[0]]]++; wx[ZHI_WX[gz[1]]]++;
  });

  // 大运
  const yearGan = yearGZ[0];
  const isYang = YANG_GAN.has(yearGan);
  const forward = (gender === 'male' && isYang) || (gender === 'female' && !isYang);
  const monthIdx = gzIndex(monthGZ);

  const terms = [
    [1,1,1],[3,2,2],[5,3,3],[7,4,4],[9,5,5],[11,6,6],
    [13,7,7],[15,8,8],[17,9,9],[19,10,10],[21,11,11],[23,12,0]
  ]; // [n, month(1-12), 月支idx]
  const birth = new Date(sy, sm-1, sd + dayShift, useH, smi);
  const termDates = [];
  for (const yy of [sy-1, sy, sy+1]){
    for (const [n, mo, bIdx] of terms){
      const dayT = calendar.getTerm(yy, n);
      termDates.push({ date: new Date(yy, mo-1, dayT, 0, 0), branch: bIdx });
    }
  }
  let target = null;
  if (forward){
    const later = termDates.filter(t => t.date > birth).sort((a,b)=>a.date-b.date);
    target = later[0];
  } else {
    const earlier = termDates.filter(t => t.date < birth).sort((a,b)=>b.date-a.date);
    target = earlier[0];
  }
  let qiYun = {years:0, months:0};
  let dayun = [];
  if (target){
    const diffDays = Math.abs((target.date - birth) / 86400000);
    const years = diffDays / 3;
    qiYun = { years: Math.floor(years), months: Math.round((years - Math.floor(years)) * 12) };
    for (let i=0; i<8; i++){
      const idx = ((monthIdx + (forward ? 1 : -1) * (i+1)) % 60 + 60) % 60;
      const gz = GZ_60[idx];
      dayun.push({ age: qiYun.years + i*10, gz, wx: GAN_WX[gz[0]] });
    }
  }

  // 强弱 / 喜用神 / 十神 / 批断
  const dmWx = GAN_WX[dayStem];
  const P = {year:yearGZ, month:monthGZ, day:dayGZ, hour:hourGZ};
  const tg = {
    year: pillarTG(dayStem, dmWx, yearGZ),
    month: pillarTG(dayStem, dmWx, monthGZ),
    day: pillarTG(dayStem, dmWx, dayGZ),
    hour: pillarTG(dayStem, dmWx, hourGZ)
  };
  // 当前大运 / 流年
  const curYear = new Date().getFullYear();
  const curAge = curYear - sy;
  const activeDayun = dayun.filter(l => l.age <= curAge);
  const curDayunGz = activeDayun.length ? activeDayun[activeDayun.length - 1].gz : monthGZ;
  const liuNianGz = calendar.solar2lunar(curYear, 6, 1).gzYear;
  const curDayunTG = pillarTG(dayStem, dmWx, curDayunGz);
  const liuNianTG = pillarTG(dayStem, dmWx, liuNianGz);
  const score = strengthScore(dmWx, P);
  const strong = score >= 3.5; const mid = score >= 2 && score < 3.5;
  const resolved = AD_resolveXiJi(P, dayStem, dmWx, score);
  const pattern = resolved.pattern, congType = resolved.congType;
  let strengthLabel;
  if (pattern === 'zhuanwang') strengthLabel = '专旺格（日主极旺）';
  else if (pattern === 'cong') strengthLabel = '从格（弃命相从）';
  else if (score >= 4.5) strengthLabel = '身强（偏旺）';
  else if (score >= 3.5) strengthLabel = '身偏强';
  else if (score >= 2){ strengthLabel = '中和（接近平衡，喜忌宜随运而取）'; }
  else strengthLabel = '身弱';

  const yin = wuXingProducing(dmWx), shang = WX_SHENG[dmWx], cai = WX_KE[dmWx], guan = wuXingControlling(dmWx);
  let _xi = resolved.xi, _ji = resolved.ji;
  if (resolved.pattern === 'normal'){
    const comp = AD_comprehensiveXiJi(resolved, wx, P.month[1]);
    _xi = comp.xi; _ji = comp.ji;
  }
  const xi = _xi, ji = _ji;
  const xiNames = xi.map(w=>WX_NAME[w]), jiNames = ji.map(w=>WX_NAME[w]);

  const fortuneLines = dayun.map(d=>{
    const gw = GAN_WX[d.gz[0]], zw = ZHI_WX[d.gz[1]];
    const gwXi = xi.includes(gw), zwXi = xi.includes(zw);
    const gwJi = ji.includes(gw), zwJi = ji.includes(zw);
    let tag, isXi, isJi;
    if (gwXi && zwXi){ tag = '用神运·大吉'; isXi = true; isJi = false; }
    else if (gwXi || zwXi){ tag = '用神运·吉'; isXi = true; isJi = false; }
    else if (gwJi && zwJi){ tag = '忌神运·慎'; isXi = false; isJi = true; }
    else { tag = '平运'; isXi = false; isJi = false; }
    const startYear = sy + d.age;
    const liuNian = [];
    for (let k = 0; k < 10; k++){
      const yr = startYear + k;
      const gz = yearGanZhi(yr);
      liuNian.push({ gz, year: yr, age: d.age + k, desc: liuNianPiDuan(dayStem, dmWx, gz, xiNames, jiNames, yr, AD_liuNianInteract(P, gz, curDayunGz).map(x=>x.text).join('；')) });
    }
    const desc = dayunPiDuan(dayStem, dmWx, d.gz, isXi, isJi, xiNames, jiNames);
    return { age:d.age, gz:d.gz, tag, isXi, isJi, liuNian, desc };
  });
  const dom = dominantTenGod(tg);
  const yueLing = monthGZ[1];
  const yueWx = ZHI_WX[yueLing];
  const tiaoNote = (function(){ if(['亥','子','丑'].includes(yueLing)) return '生于寒冬，局中盼火暖局，性含内秀而待时而发'; if(['巳','午','未'].includes(yueLing)) return '生于炎夏，局中需水润泽，性显外华而贵涵蓄'; return ''; })();
  let personality = (DM_TRAIT[dayStem]||'');
  if (dom) personality += `命局「${dom}」较显，${TEN_GOD_TRAIT[dom]||''}。`;
  personality += `月令坐${yueLing}（${WX_NAME[yueWx]}）。`;
  if (tiaoNote) personality += tiaoNote + '。';
  if (pattern==='zhuanwang') personality += '专旺成格，性情专一果决、敢作敢当，宜顺其势而为。';
  else if (pattern==='cong') personality += '从格弃命，识时务而善变通，宜随环境借力成事。';


  // 婚姻：配偶宫（日支）+ 妻星/夫星
  const spouseWx = gender === 'male' ? cai : guan;
  const spouseName = gender === 'male' ? '财星（妻星）' : '官杀（夫星）';
  let sc = 0;
  // 配偶星统计纳入地支中余气（P0-2：原仅取本气，会漏算藏干中的妻/夫星）
  [yearGZ,monthGZ,dayGZ,hourGZ].forEach(gz=>{
    if (GAN_WX[gz[0]]===spouseWx) sc++;
    (HIDDEN[gz[1]]||[]).forEach(g=>{ if (GAN_WX[g]===spouseWx) sc++; });
  });
  const palaceWx = ZHI_WX[dayGZ[1]];
  const palaceXi = xi.includes(palaceWx);
  const marriage = `日支（夫妻宫）为「${dayGZ[1]}」属${WX_NAME[palaceWx]}${palaceXi?'，为喜用，主夫妻和顺、互相助益':''}。${spouseName}在四柱见 ${sc} 处，${sc>=2?'星明有力，'+(gender==='male'?'妻缘':'夫缘')+'深厚':sc===1?'星有根气，尚可有依':(gender==='male'?'妻星偏弱，宜晚婚或用心经营':'夫星偏弱，宜晚婚或多加经营')}。配偶宫与星情宜结合全局详参。`;

  // 袁天罡称骨（P2-3：改用农历年干支，春节为界，修正立春—春节间出生者骨重偏差）
  const lunarYearGZ = (obj && typeof obj.lYear === 'number') ? yearGanZhi(obj.lYear) : yearGZ;
  const cg = chengu(lunarYearGZ, obj.lMonth, obj.lDay, hourBranch(useH));
  // 财运总趋势 / 工作事业
  const caiWx = WX_KE[dmWx];
  const careerWx = wuXingControlling(dmWx);
  const wealth = wealthAnalysis(dayStem, dmWx, caiWx, xi.includes(caiWx), xiNames, jiNames, P, strong, mid, dom, pattern);
  const career = careerAnalysis(dayStem, dmWx, careerWx, wuXingProducing(dmWx), xi.includes(careerWx), xiNames, jiNames, P, strong, mid, dom, pattern);

  return {
    year:yearGZ, month:monthGZ, day:dayGZ, hour:hourGZ,
    disclaimer: '以上命理分析仅供传统文化娱乐参考，不作为任何人生决策依据。',
    dayMaster:dayStem, dayMasterWx:dmWx,
    wx, dayun, qiYun, forward,
    lunarText: obj.IMonthCn + obj.IDayCn,
    solarText: `${sy}年${sm}月${sd+dayShift}日`,
    calType, trueSolar, longitude, ziType, notes,
    tenGods: Object.assign({}, tg, { dayun: curDayunTG, liuNian: liuNianTG }),
    curDayunGz, liuNianGz, liuNianYear: curYear, startedDayun: activeDayun.length > 0,
    strengthLabel, strong, score: Math.round(score*10)/10,
    pattern, congType,
    xiNames, jiNames,
    personality,
    fortuneLines,
    liuNianDesc: liuNianPiDuan(dayStem, dmWx, liuNianGz, xiNames, jiNames, undefined, AD_liuNianInteract(P, liuNianGz, curDayunGz).map(x=>x.text).join('；')),
    activeDayunIdx: (()=>{ const ca = new Date().getFullYear() - sy; let ai = 0; dayun.forEach((d,i)=>{ if (d.age <= ca) ai = i; }); return ai; })(),
    marriage,
    chengu: cg, wealth, career,
    advanced: AD_computeAdvanced(P, dayStem, dmWx, xi, ji, monthGZ[1], dayGZ[1], yearGZ[1], curDayunGz, liuNianGz, strong, score, wx, pattern, congType, mid)
  };
}

/* ===================================================================
 * 进阶批断模块（AD_ 前缀，自包含，避免与引擎已有符号冲突）
 * 包含：纳音 / 神煞补全 / 地支刑冲合害破 / 调候用神 /
 *       格局精断（透干·三合三会·专旺从化） / 十神组合 /
 *       用神分层（扶抑·调候·通关·病药） / 六亲 / 流年交互
 * 依赖（两引擎均有同名）：GZ_60, BRANCHES, STEMS, GAN_WX, ZHI_WX,
 *   WX_NAME, WX_SHENG, WX_KE, HIDDEN, wuXingProducing, wuXingControlling,
 *   shiShen, pillarTG, sanheOf
 * =================================================================== */

/* ---------- 纳音五行（六十甲子） ---------- */
const AD_NAYIN_NAMES = ['海中金','炉中火','大林木','路旁土','剑锋金','山头火','涧下水','城头土','白蜡金','杨柳木','泉中水','屋上土','霹雳火','松柏木','长流水','沙中金','山下火','平地木','壁上土','金箔金','覆灯火','天河水','大驿土','钗钏金','桑柘木','大溪水','沙中土','天上火','石榴木','大海水'];
const AD_NAYIN = {};
GZ_60.forEach((gz,i)=>{ AD_NAYIN[gz] = AD_NAYIN_NAMES[Math.floor(i/2)]; });
function AD_sanheOf(zhi){
  if(zhi==='申'||zhi==='子'||zhi==='辰') return '水';
  if(zhi==='寅'||zhi==='午'||zhi==='戌') return '火';
  if(zhi==='亥'||zhi==='卯'||zhi==='未') return '木';
  if(zhi==='巳'||zhi==='酉'||zhi==='丑') return '金';
  return '';
}

/* ---------- 神煞（全量，自包含常量 AD_ 前缀） ---------- */
const AD_TIANYI = {'甲':['丑','未'],'戊':['丑','未'],'庚':['寅','午'],'乙':['子','申'],'己':['子','申'],'丙':['亥','酉'],'丁':['亥','酉'],'壬':['卯','巳'],'癸':['卯','巳'],'辛':['寅','午']};
const AD_SH_MAP = {'水':{ma:'寅',tao:'酉',hua:'辰',jiang:'子'},'火':{ma:'申',tao:'卯',hua:'戌',jiang:'午'},'木':{ma:'巳',tao:'子',hua:'未',jiang:'卯'},'金':{ma:'亥',tao:'午',hua:'丑',jiang:'酉'}};
const AD_YUEDE = {'火':'丙','水':'壬','木':'甲','金':'庚'};
const AD_TIANDE = {'寅':{t:'干',v:'丁'},'卯':{t:'支',v:'申'},'辰':{t:'干',v:'壬'},'巳':{t:'干',v:'辛'},'午':{t:'支',v:'亥'},'未':{t:'干',v:'癸'},'申':{t:'支',v:'寅'},'酉':{t:'支',v:'辰'},'戌':{t:'干',v:'丙'},'亥':{t:'支',v:'卯'},'子':{t:'支',v:'午'},'丑':{t:'干',v:'庚'}};
function AD_guChenGuaShu(dayZhi){
  if(['寅','卯','辰'].includes(dayZhi)) return ['巳','丑'];
  if(['巳','午','未'].includes(dayZhi)) return ['申','辰'];
  if(['申','酉','戌'].includes(dayZhi)) return ['亥','未'];
  if(['亥','子','丑'].includes(dayZhi)) return ['寅','戌'];
  return ['',''];
}
const AD_WENCHANG = {'甲':'巳','乙':'午','丙':'申','丁':'酉','戊':'申','己':'酉','庚':'亥','辛':'子','壬':'寅','癸':'卯'};
const AD_YANGREN  = {'甲':'卯','乙':'辰','丙':'午','戊':'午','丁':'未','己':'未','庚':'酉','辛':'戌','壬':'子','癸':'丑'};
const AD_LUSHEN   = {'甲':'寅','乙':'卯','丙':'巳','戊':'巳','丁':'午','己':'午','庚':'申','辛':'酉','壬':'亥','癸':'子'};
const AD_WANG_SHEN = {'水':'申','木':'亥','火':'寅','金':'巳'}; // 三合局长生=亡神
const AD_JIE_SHEN  = {'水':'巳','木':'寅','火':'亥','金':'申'}; // 三合局绝=劫煞
const AD_JIANG_XING = {'水':'子','木':'卯','火':'午','金':'酉'}; // 三合局帝旺=将星
const AD_HONGLUAN = {'子':'卯','丑':'寅','寅':'丑','卯':'子','辰':'亥','巳':'戌','午':'酉','未':'申','申':'未','酉':'午','戌':'巳','亥':'辰'};
function AD_shenshaFull(zhi, gan, dayGan, dayZhi, monthZhi, yearZhi){
  const list = [];
  if((AD_TIANYI[dayGan]||[]).includes(zhi)) list.push('天乙贵人');
  // P1-4：桃花/驿马/华盖/将星/亡神/劫煞/灾煞/官符 以日支、年支并参，分别标注（日）/（年）
  const pushBy = (baseZhi, tag) => {
    const sh = AD_sanheOf(baseZhi);
    if(!sh) return;
    const m = AD_SH_MAP[sh];
    if(zhi===m.ma) list.push('驿马('+tag+')');
    if(zhi===m.tao) list.push('桃花('+tag+')');
    if(zhi===m.hua) list.push('华盖('+tag+')');
    const ji = BRANCHES.indexOf(m.jiang);
    if(zhi===BRANCHES[(ji+6)%12]) list.push('灾煞('+tag+')');
    if(zhi===BRANCHES[(ji+1)%12]) list.push('官符('+tag+')');
    if(zhi===AD_WANG_SHEN[sh]) list.push('亡神('+tag+')');
    if(zhi===AD_JIE_SHEN[sh]) list.push('劫煞('+tag+')');
    if(zhi===AD_JIANG_XING[sh]) list.push('将星('+tag+')');
  };
  pushBy(dayZhi, '日');
  if (yearZhi && yearZhi !== dayZhi) pushBy(yearZhi, '年');
  const yd = AD_YUEDE[AD_sanheOf(monthZhi)];
  if(yd && gan===yd) list.push('月德');
  const td = AD_TIANDE[monthZhi];
  if(td){ if(td.t==='支' && td.v===zhi) list.push('天德'); else if(td.t==='干' && td.v===gan) list.push('天德'); }
  const gc = AD_guChenGuaShu(dayZhi);
  if(zhi===gc[0]) list.push('孤辰');
  if(zhi===gc[1]) list.push('寡宿');
  if(zhi===AD_WENCHANG[dayGan]) list.push('文昌');
  if(zhi===AD_YANGREN[dayGan]) list.push(isYangGan(dayGan)?'羊刃':'阴刃'); // P2-5：阴干羊刃标注为阴刃
  if(zhi===AD_LUSHEN[dayGan]) list.push('禄神');
  if(zhi===AD_HONGLUAN[yearZhi]) list.push('红鸾');
  const hlIdx = BRANCHES.indexOf(AD_HONGLUAN[yearZhi]);
  if(hlIdx>=0 && zhi===BRANCHES[(hlIdx+6)%12]) list.push('天喜');
  return list;
}

/* ---------- 地支刑冲合害破 ---------- */
const AD_CHONG = [['子','午'],['丑','未'],['寅','申'],['卯','酉'],['辰','戌'],['巳','亥']];
const AD_LIUHE = [['子','丑'],['寅','亥'],['卯','戌'],['辰','酉'],['巳','申'],['午','未']];
const AD_SANHE = {'水':['申','子','辰'],'火':['寅','午','戌'],'木':['亥','卯','未'],'金':['巳','酉','丑']};
const AD_SANHUI = {'木':['寅','卯','辰'],'火':['巳','午','未'],'金':['申','酉','戌'],'水':['亥','子','丑']};
const AD_XING = [['寅','巳','申'],['丑','戌','未'],['子','卯'],['辰'],['午'],['酉'],['亥']];
const AD_HAI = [['子','未'],['丑','午'],['寅','巳'],['卯','辰'],['申','亥'],['酉','戌']];
const AD_PO = [['子','酉'],['丑','辰'],['寅','亥'],['卯','午'],['巳','申'],['未','戌']];
function AD_relateTwo(a, b){
  if(a===b) return '';
  for(const p of AD_CHONG) if((p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a)) return '相冲';
  for(const p of AD_LIUHE) if((p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a)) return '六合';
  for(const k in AD_SANHE){ const arr=AD_SANHE[k]; if(arr.includes(a)&&arr.includes(b)&&a!==b) return '三合'+k; }
  for(const k in AD_SANHUI){ const arr=AD_SANHUI[k]; if(arr.includes(a)&&arr.includes(b)&&a!==b) return '三会'+k; }
  for(const g of AD_XING){ if(g.length>1 && g.includes(a) && g.includes(b)) return '相刑'; if(g.length===1 && g[0]===a && g[0]===b) return '自刑'; }
  for(const p of AD_HAI) if((p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a)) return '相害';
  for(const p of AD_PO) if((p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a)) return '相破';
  return '';
}
function AD_relateAll(zhis){
  const out = [];
  const seen = new Set();
  for(let i=0;i<zhis.length;i++){
    for(let j=i+1;j<zhis.length;j++){
      const a=zhis[i], b=zhis[j];
      if(a===b){ const key='同'+a; if(!seen.has(key)){ seen.add(key); out.push({text:'地支「'+a+'」伏吟（重复出现），事象叠加', type:'伏吟'}); } continue; }
      const r = AD_relateTwo(a,b);
      if(r){ const key=[a,b,r].sort().join(''); if(!seen.has(key)){ seen.add(key); out.push({text:'「'+a+'」与「'+b+'」'+r, type:r}); } }
    }
  }
  return out;
}

/* ---------- 调候用神 ---------- */
function AD_tiaohou(monthZhi, dmWx){
  const cold = ['亥','子','丑'];
  const hot = ['巳','午','未'];
  if(cold.includes(monthZhi)) return '月令属寒（亥子丑），金水寒湿，宜丙丁火暖局调候，寒谷回春则发。';
  if(hot.includes(monthZhi)) return '月令属燥（巳午未），火土燥烈，宜壬癸水润局调候，水火既济则秀。';
  if(monthZhi==='寅'||monthZhi==='卯') return '春月温和，木渐盛，初春犹寒可借丙火，仲春不必强调候。';
  if(monthZhi==='申'||monthZhi==='酉'||monthZhi==='戌') return '秋月金旺，燥金需水润，尤戌月土燥，调候以水为急。';
  return '月令平和，调候并非首要，仍以扶抑日主为用。';
}

/* ---------- 格局精断 ---------- */
function AD_geJuJing(P, dayGan, dmWx, monthZhi, monthBenQi, geJuName, score, strong, pattern, mid){
  const gans = [P.year[0],P.month[0],P.day[0],P.hour[0]];
  const zhis = [P.year[1],P.month[1],P.day[1],P.hour[1]];
  const out = [];
  if(geJuName){
    const hasTou = gans.some(g => shiShen(dayGan, dmWx, g, GAN_WX[g]) === geJuName);
    out.push('格局「'+geJuName+'格」：' + (hasTou ? '月令本气透于天干，格局清纯有力。' : '月令本气伏于地支未透天干，格局力量稍减，待大运流年引动方显。'));
  }
  for(const k in AD_SANHE){ const arr=AD_SANHE[k]; if(arr.every(z=>zhis.includes(z))) out.push('地支三合'+WX_NAME[k]+'局（'+arr.join('')+'），五行气势汇聚成势。'); }
  for(const k in AD_SANHUI){ const arr=AD_SANHUI[k]; if(arr.every(z=>zhis.includes(z))) out.push('地支三会'+WX_NAME[k]+'局（'+arr.join('')+'），方局成势，性情专一。'); }
  // 专旺格：日主+比劫+印极旺且无官杀
  const tgSS = gans.map(g => shiShen(dayGan, dmWx, g, GAN_WX[g]));
  const bx = tgSS.filter(s=>s==='比肩'||s==='劫财').length;
  const yin = tgSS.filter(s=>s==='正印'||s==='偏印').length;
  const guan = tgSS.filter(s=>s==='正官'||s==='七杀').length;
  if((bx+yin) >= 3 && guan === 0 && score >= 4.5){
    const zw = {'wood':'曲直','fire':'炎上','earth':'稼穑','metal':'从革','water':'润下'}[dmWx];
    out.push('专旺格（'+zw+'格）：日主极旺，比劫印绶林立而无官杀克泄，宜顺其旺势，喜行比劫印运，忌财官。');
  }
  // 从格：日主极弱、日主外（年/月/时）无印比、且地支（本/中/余气）亦无印比之根。
  // 须排除日干自身（日干恒为比肩）否则条件永不成立；P0-2 后中余气参与，须查地支根方能定真从。
  const otherSS = [P.year[0],P.month[0],P.hour[0]].map(g => shiShen(dayGan, dmWx, g, GAN_WX[g]));
  const obx = otherSS.filter(s=>s==='比肩'||s==='劫财').length;
  const oyin = otherSS.filter(s=>s==='正印'||s==='偏印').length;
  let oRoot = false;
  [P.year[1],P.month[1],P.day[1],P.hour[1]].forEach(z=>{ (HIDDEN[z]||[]).forEach(g=>{ const s=shiShen(dayGan,dmWx,g,GAN_WX[g]); if(s==='正印'||s==='偏印'||s==='比肩'||s==='劫财') oRoot=true; }); });
  if(score < 2 && obx === 0 && oyin === 0 && !oRoot){
    let fromWhat = '从势';
    if(otherSS.includes('正财')||otherSS.includes('偏财')) fromWhat = '从财';
    else if(otherSS.includes('正官')||otherSS.includes('七杀')) fromWhat = '从杀';
    else if(otherSS.includes('食神')||otherSS.includes('伤官')) fromWhat = '从儿';
    out.push('从格（'+fromWhat+'格）：日主孤立无援，极弱而弃命相从，喜行所从之旺神运，忌印比扶身。');
  }
  if(out.length===0) out.push('命局平正，无特殊成格；以扶抑日主、依喜忌取用为要，行运宜补喜用。');
  else {
    let zp;
    if (pattern === 'zhuanwang') zp = '极旺成格，宜顺其旺势、行比劫印运则发，忌财官克泄';
    else if (pattern === 'cong') zp = '弃命相从，宜行所从旺神之运，忌印比扶身破格';
    else if (mid) zp = '中和，不偏不倚，随运而发，行运得力则成';
    else zp = (strong ? '偏旺，顺其势、用克泄耗则成' : '偏弱，得生扶比劫则发');
    out.push('总评：日主' + zp + (geJuName ? '，以'+geJuName+'格为体' : '') + '。');
  }
  return out;
}

/* ---------- 十神组合 ---------- */
function AD_combos(P, dayGan, dmWx){
  const gans = [P.year[0],P.month[0],P.day[0],P.hour[0]];
  const tgSS = gans.map(g => shiShen(dayGan, dmWx, g, GAN_WX[g]));
  const set = new Set(tgSS);
  const out = [];
  if(set.has('伤官') && set.has('正官')) out.push('伤官见官：才华外露而犯正官，主是非口舌，宜以印星调和或收敛锋芒。');
  if(set.has('食神') && set.has('七杀')) out.push('食神制杀：食神驾御七杀，以技立身，武职或专业技艺易成。');
  if((set.has('正财')||set.has('偏财')) && set.has('正官')) out.push('财官相生：财能生官，利仕途与实业，富贵可期。');
  if(set.has('正官') && set.has('正印')) out.push('官印相生：官来生印，印来护官，主清贵、文途顺畅。');
  if(set.has('伤官') && set.has('正印')) out.push('伤官佩印：伤官之锐得印绶收敛，才华得显而不招祸，文采飞扬。');
  if((set.has('比肩')||set.has('劫财')) && (set.has('正财')||set.has('偏财'))) out.push('比劫争财：同辈分财，合作易生纷争，财来财去宜独立经营。');
  if((set.has('正财')||set.has('偏财')) && (set.has('正印')||set.has('偏印'))) out.push('财星坏印：财来克印，重实务而轻书香，或因财损名。');
  return out;
}

/* ---------- 用神分层 ---------- */
function AD_yongShen(dmWx, strong, xiWxArr, jiWxArr, tiaoWx, wx, pattern, congType, mid){
  const out = [];
  const xiNames = xiWxArr.map(w=>WX_NAME[w]).join('、');
  if (pattern === 'zhuanwang'){
    out.push('专旺用神：日主极旺成格，宜顺其旺势，以'+xiNames+'（比劫、印绶）为用——喜行比劫印运，忌财官克泄，犯之则激怒旺神而多挫。');
  } else if (pattern === 'cong'){
    const congLabel = {cong_cai:'从财',cong_sha:'从杀',cong_er:'从儿',cong_shi:'从势'}[congType] || '从势';
    out.push('从格用神：日主弃命相从（'+congLabel+'格），以'+xiNames+'为用——喜行所从旺神之运，忌印比扶身，一逢生扶则「假从破格」而凶。');
  } else if(strong){
    out.push('扶抑用神：日主偏旺，宜克泄耗，以'+xiNames+'为用——宜行克泄耗之运，从事需施展、表达、流动之业；忌生扶比劫之运，防恃旺生骄、刚极易折。');
  } else if(mid){
    out.push('扶抑用神：日主中和，不偏不倚，喜忌宽泛，以'+xiNames+'为用——宜随大运流年而取用，行运得力则成，不执一端。');
  } else {
    out.push('扶抑用神：日主偏弱，宜生扶比劫，以'+xiNames+'为用——宜行生扶之运，得长辈、同伴之力；忌克泄耗之运，防身弱不胜其任。');
  }
  if(tiaoWx) out.push('调候用神：' + (tiaoWx==='fire' ? '寒局需火（丙丁）暖之，寒谷回春则精神发越。' : '燥局需水（壬癸）润之，水火既济则秀气流行。'));
  if (pattern === 'normal'){
    // 通关：两五行相战
    const strong2 = Object.keys(wx).filter(w=>wx[w]>=3);
    if(strong2.length>=2){
      const pair = [strong2[0], strong2[1]];
      const bridge = {'wood|fire':'earth','fire|earth':'metal','earth|metal':'water','metal|water':'wood','water|wood':'fire',
                      'wood|metal':'fire','fire|water':'wood','earth|water':'metal','metal|wood':'water','water|earth':'wood'}[pair.sort().join('|')];
      if(bridge) out.push('通关用神：'+WX_NAME[pair[0]]+'与'+WX_NAME[pair[1]]+'交战不和，宜用'+WX_NAME[bridge]+'居中通关——宜居间调和、中介斡旋之位，化敌为友。');
    }
    // 病药：最强旺五行为病，克之者为药
    const maxWx = Object.keys(wx).reduce((a,b)=> wx[a]>=wx[b]?a:b);
    const ke5 = {wood:'metal',fire:'water',earth:'wood',metal:'fire',water:'earth'};
    out.push('病药用神：'+WX_NAME[maxWx]+'过旺为病，以'+WX_NAME[ke5[maxWx]]+'制之为药——宜行制病之运、从事制化之业，治病即建功。');
  }
  return out;
}

/* ---------- 六亲定位 ---------- */
function AD_liuQin(P, dayGan, dmWx){
  const gans = [P.year[0],P.month[0],P.day[0],P.hour[0]];
  const zhis = [P.year[1],P.month[1],P.day[1],P.hour[1]];
  let yin=0, bi=0, shi=0, cai=0;
  gans.forEach(g=>{ const s=shiShen(dayGan,dmWx,g,GAN_WX[g]); if(s==='正印'||s==='偏印')yin++; else if(s==='比肩'||s==='劫财')bi++; else if(s==='食神'||s==='伤官')shi++; else if(s==='正财'||s==='偏财')cai++; });
  zhis.forEach(z=>{ (HIDDEN[z]||[]).forEach(g=>{ const s=shiShen(dayGan,dmWx,g,GAN_WX[g]); if(s==='正印'||s==='偏印')yin++; else if(s==='比肩'||s==='劫财')bi++; else if(s==='食神'||s==='伤官')shi++; else if(s==='正财'||s==='偏财')cai++; }); });
  const r = {};
  r.父母 = '印星（父母）见 '+yin+' 处：'+(yin>=2?'双亲荫护深厚，得长辈力。':yin===1?'有长辈依靠。':'印星偏弱，宜自立、主动孝养双亲。');
  r.兄弟 = '比劫（兄弟）见 '+bi+' 处：'+(bi>=2?'手足情深、朋辈助力多。':bi===1?'兄弟各立。':'比劫弱，独立性强、少依朋辈。');
  r.子女 = '食伤（子女）见 '+shi+' 处：'+(shi>=2?'子女缘厚、易得子女力。':shi===1?'有子女缘。':'食伤弱，子女宜晚、或用心教养。');
  r.夫妻 = '财官（夫妻）见 '+cai+' 处：'+(cai>=2?'配偶星明，夫妻缘分深厚。':cai===1?'配偶有根气。':'配偶星偏弱，宜晚婚、多经营。');
  return r;
}

/* ---------- 流年 × 大运 × 命局 三方交互 ---------- */
function AD_liuNianInteract(P, liuNianGz, curDayunGz){
  const lnZ = liuNianGz[1];
  const targets = [
    ['年支',P.year[1]],['月支',P.month[1]],['日支',P.day[1]],['时支',P.hour[1]]
  ];
  if(curDayunGz) targets.push(['大运支',curDayunGz[1]]);
  const out = [];
  targets.forEach(([name,z])=>{
    const r = AD_relateTwo(lnZ, z);
    if(r) out.push({text:'流年「'+lnZ+'」与'+name+'「'+z+'」'+r+'。', info:AD_relExplain(r)+'（'+AD_LN_PILLAR[name]+'）'});
  });
  return out;
}

/* ---------- 解释字典（纳音 / 神煞 / 地支关系 / 流年宫位） ---------- */
const AD_NAYIN_DESC = {
  '海中金':'潜藏未露之金，性沉静，宜深造蓄力、厚积薄发。',
  '炉中火':'锻造炼器之火，性急进，宜磨砺成材，忌散漫无恒。',
  '大林木':'参天成林之木，性仁厚，宜扎根固本，忌飘摇无根。',
  '路旁土':'承载万物之土，性宽厚，宜稳守务实，忌轻浮易动。',
  '剑锋金':'刚锐锋利之金，性果决，宜施展锋芒，忌妄动招损。',
  '山头火':'高处照远之火，性明朗，宜声名外显，忌虚浮无实。',
  '涧下水':'幽静清澈之水，性柔润，宜涵养智慧，忌污浊混杂。',
  '城头土':'护卫城垣之土，性稳重，宜守成庇护，忌动摇根基。',
  '白蜡金':'饰用柔金，性灵巧，宜精巧营为、修饰仪表。',
  '杨柳木':'随风柔木，性柔韧，宜顺势而为，忌刚折易断。',
  '泉中水':'源泉活水，性清灵，宜生养不息，忌枯竭无源。',
  '屋上土':'覆庇之家土，性安顿，宜安居乐业，忌漂泊无依。',
  '霹雳火':'震雷烈火，性骤变，宜把握时机一击，忌轻躁妄动。',
  '松柏木':'耐寒长青之木，性坚贞，宜操守不改，忌随波逐流。',
  '长流水':'奔流不息之水，性通达，宜顺势远行，忌停滞淤塞。',
  '沙中金':'埋沙藏金，性内秀，宜淘炼方显，忌埋没无闻。',
  '山下火':'霞映山火，性温和，宜文采外溢，忌刻意炫耀。',
  '平地木':'广泽之木，性敦厚，宜普惠包容，忌偏私狭隘。',
  '壁上土':'装饰之土，性粉饰，宜修饰门面，忌虚饰无实。',
  '金箔金':'贴金薄饰，性华美，宜点缀生辉，忌浮夸无根。',
  '覆灯火':'夜照之灯，性幽明，宜指引暗途，忌昏昧无光。',
  '天河水':'天降甘霖，性润泽，宜普施恩惠，忌泛滥无归。',
  '大驿土':'通途之土，性通达，宜交际往来、四方得力。',
  '钗钏金':'首饰之金，性华贵，宜妆点受赏、为人赏识。',
  '桑柘木':'养蚕之木，性柔润，宜养育手艺，忌折损无成。',
  '大溪水':'溪壑奔涌，性活泼，宜奔放进取，忌泛滥无制。',
  '沙中土':'积沙成洲，性聚散，宜积聚渐成，忌涣散无收。',
  '天上火':'太阳之火，性光明，宜普照显达，忌亢旱无润。',
  '石榴木':'多子之木，性繁盛，宜开花结果、人丁兴旺。',
  '大海水':'浩瀚之水，性包容，宜胸襟开阔，忌泛滥无制。'
};
const AD_NAYIN_GONG = {'年柱':'祖上根基·少年运','月柱':'父母门庭·青年运','日柱':'自身夫妻·中年运','时柱':'子女晚景·老运'};
const AD_SHENSHA_DESC = {
  '天乙贵人':{typ:'吉',typCls:'good',desc:'命中至贵，遇难呈祥，得人扶助。'},
  '驿马':{typ:'中',typCls:'mid',desc:'主奔走变动、远行迁徙，宜动中求成。'},
  '桃花':{typ:'中',typCls:'mid',desc:'主情缘人缘，亦主风流，过旺则易惹纠纷。'},
  '华盖':{typ:'中',typCls:'mid',desc:'主聪颖孤高、艺术宗教缘，性喜独处。'},
  '灾煞':{typ:'凶',typCls:'bad',desc:'主意外灾殃，宜谨慎防灾。'},
  '官符':{typ:'凶',typCls:'bad',desc:'主口舌官非、争讼，宜守法避争。'},
  '月德':{typ:'吉',typCls:'good',desc:'月中德神，化凶为吉，性仁厚。'},
  '天德':{typ:'吉',typCls:'good',desc:'至高福德，解厄消灾，大吉之神。'},
  '孤辰':{typ:'凶',typCls:'bad',desc:'主孤寡离群，六亲缘薄。'},
  '寡宿':{typ:'凶',typCls:'bad',desc:'主孤寂少伴，女命尤验。'},
  '文昌':{typ:'吉',typCls:'good',desc:'主文采学识、功名显达，利考试。'},
  '羊刃':{typ:'凶',typCls:'bad',desc:'刚烈刑伤之神，主血光争斗，制化为权。'},
  '禄神':{typ:'吉',typCls:'good',desc:'主爵禄安稳、衣食丰足。'},
  '亡神':{typ:'凶',typCls:'bad',desc:'主心神不宁、暗耗，宜静守。'},
  '劫煞':{typ:'凶',typCls:'bad',desc:'主劫夺损耗、突发变故。'},
  '将星':{typ:'吉',typCls:'good',desc:'主权威统领、武职或管理之才。'},
  '红鸾':{typ:'吉',typCls:'good',desc:'主姻缘喜庆、婚恋机缘。'},
  '天喜':{typ:'吉',typCls:'good',desc:'主喜事临门、添丁纳福。'}
};
function AD_relExplain(type){
  if(type.indexOf('三合')===0){ const el=type.slice(2); return '三合'+el+'局，三气相投而生助，主贵人扶持、助力汇聚，成事有凭。'; }
  if(type.indexOf('三会')===0){ const el=type.slice(2); return '三会'+el+'方局，气势专一而盛，主志同道合、阵营分明、力量凝聚。'; }
  const MAP = {
    '相冲':'冲者动也，主变动、迁居、远行、冲突。喜用受冲则损，忌神受冲则散——吉凶在动静之间。',
    '六合':'合者和也，主人缘和合、合作顺遂、姻缘暗动；亦主牵绊依恋，事宜借力而成。',
    '相刑':'刑者伤也，主口舌、刑伤、官非、内心纠结，宜忍让调和。',
    '自刑':'自刑，主自我纠结、内耗钻牛角，宜放宽心境。',
    '相害':'害者损也，主暗中小人、背后妨害、亲情有隙，宜明察防微。',
    '相破':'破者耗也，主破财破损、情谊断裂、暗中消耗，宜保守。',
    '伏吟':'伏吟，主事象重复、迟滞、旧事重提，宜守成不宜冒进。'
  };
  return MAP[type] || '';
}
const AD_LN_PILLAR = {'年支':'太岁（祖基·自身根基）','月支':'父母兄弟宫','日支':'夫妻宫（自身配偶）','时支':'子女宫（晚辈）','大运支':'当前大运'};

/* ---------- 汇总入口 ---------- */
function AD_computeAdvanced(P, dayGan, dmWx, xiWxArr, jiWxArr, monthZhi, dayZhi, yearZhi, curDayunGz, liuNianGz, strong, score, wx, pattern, congType, mid){
  const pillars = [
    {role:'年柱', gz:P.year}, {role:'月柱', gz:P.month}, {role:'日柱', gz:P.day}, {role:'时柱', gz:P.hour}
  ];
  const all = new Set();
  pillars.forEach(p=>{
    const gz=p.gz, gan=gz[0], zhi=gz[1];
    const list = AD_shenshaFull(zhi, gan, dayGan, dayZhi, monthZhi, yearZhi);
    list.forEach(s=>all.add(s));
  });
  const zhis = [P.year[1],P.month[1],P.day[1],P.hour[1]];
  const monthBenQi = HIDDEN[monthZhi] ? HIDDEN[monthZhi][0] : '';
  const geJuName = monthBenQi ? shiShen(dayGan, dmWx, monthBenQi, GAN_WX[monthBenQi]) : '';
  const tiaoWx = (function(){ const cold=['亥','子','丑']; const hot=['巳','午','未']; if(cold.includes(monthZhi))return 'fire'; if(hot.includes(monthZhi))return 'water'; return ''; })();
  const liuQinObj = AD_liuQin(P, dayGan, dmWx);
  const relRaw = AD_relateAll(zhis);
  const lnDetail = AD_liuNianInteract(P, liuNianGz, curDayunGz);
  return {

    nayinItems: [
      {role:'年柱', name:AD_NAYIN[P.year], gong:AD_NAYIN_GONG['年柱'], desc:AD_NAYIN_DESC[AD_NAYIN[P.year]]},
      {role:'月柱', name:AD_NAYIN[P.month], gong:AD_NAYIN_GONG['月柱'], desc:AD_NAYIN_DESC[AD_NAYIN[P.month]]},
      {role:'日柱', name:AD_NAYIN[P.day], gong:AD_NAYIN_GONG['日柱'], desc:AD_NAYIN_DESC[AD_NAYIN[P.day]]},
      {role:'时柱', name:AD_NAYIN[P.hour], gong:AD_NAYIN_GONG['时柱'], desc:AD_NAYIN_DESC[AD_NAYIN[P.hour]]}
    ],

    shenShaAll: Array.from(all),
    shenShaDesc: Array.from(all).map(s=>{ const base=s.replace(/\([年月]\)$/,''); return {name:s, typ:(AD_SHENSHA_DESC[base]||{typ:'中'}).typ, typCls:(AD_SHENSHA_DESC[base]||{typCls:'mid'}).typCls, desc:(AD_SHENSHA_DESC[base]||{desc:''}).desc}; }),

    relItems: relRaw.map(x=>({text:x.text, info:AD_relExplain(x.type)})),
    tiaohou: AD_tiaohou(monthZhi, dmWx),
    geJuJing: AD_geJuJing(P, dayGan, dmWx, monthZhi, monthBenQi, geJuName, score, strong, pattern, mid),
    combos: AD_combos(P, dayGan, dmWx),
    yongShen: AD_yongShen(dmWx, strong, xiWxArr, jiWxArr, tiaoWx, wx, pattern, congType, mid),
    liuQin: liuQinObj,
    liuQinList: [liuQinObj.父母, liuQinObj.兄弟, liuQinObj.子女, liuQinObj.夫妻],

    liuNianDetail: lnDetail
  };
}

function wxTag(wx){ return `<span class="wx-${wx}">${WX_NAME[wx]}</span>`; }

// 十二时辰下拉：value=时辰序 0-11（子…亥），标签含时间段，便于直观选择
const SHICHEN_RANGES = ['23–1','1–3','3–5','5–7','7–9','9–11','11–13','13–15','15–17','17–19','19–21','21–23'];
function fillShichenSelect(sel, defIdx){
  if (!sel) return;
  sel.innerHTML = '';
  for (let i=0;i<12;i++){
    const o=document.createElement('option');
    o.value=i; o.textContent = BRANCHES[i]+'时 '+SHICHEN_RANGES[i]+'点';
    sel.appendChild(o);
  }
  if (defIdx!=null && defIdx>=0 && defIdx<12) sel.value = defIdx;
}
// 新历 年/月/日 三个下拉（年 1900..今年，倒序便于选近期；月 1-12；日随年月变）
function populateSolarDateSelects(){
  const y=document.getElementById('bazi-year'), m=document.getElementById('bazi-month'), d=document.getElementById('bazi-day');
  if (!y||!m||!d) return;
  const cur = new Date().getFullYear();
  y.innerHTML=''; m.innerHTML=''; d.innerHTML='';
  for (let yy=cur; yy>=1900; yy--){ const o=document.createElement('option'); o.value=yy; o.textContent=yy+'年'; y.appendChild(o); }
  for (let mm=1; mm<=12; mm++){ const o=document.createElement('option'); o.value=mm; o.textContent=mm+'月'; m.appendChild(o); }
  y.value=2026; m.value=7;
  refreshSolarDays();
  d.value=2;   // 默认 2026-07-02
}
function refreshSolarDays(){
  const y=document.getElementById('bazi-year'), m=document.getElementById('bazi-month'), d=document.getElementById('bazi-day');
  if (!y||!m||!d) return;
  const yy=+y.value, mm=+m.value;
  const days = new Date(yy, mm, 0).getDate();
  const prev=+d.value;
  d.innerHTML='';
  for (let dd=1; dd<=days; dd++){ const o=document.createElement('option'); o.value=dd; o.textContent=dd+'日'; d.appendChild(o); }
  if (prev>=1 && prev<=days) d.value=prev; else d.value=days;
}
// 时辰序 → 代表时:分（保证 computeBazi 内 hourBranch 反推回同一时辰）
function shichenToHM(sc){ return [ (sc===0 ? 0 : sc*2) % 24, 0 ]; }
function setBaziDateSelects(y,m,d){
  const ySel=document.getElementById('bazi-year'), mSel=document.getElementById('bazi-month'), dSel=document.getElementById('bazi-day');
  if(!ySel||!mSel||!dSel) return;
  if ([].some.call(ySel.options, o=>+o.value===y)) ySel.value=y;
  if (m>=1 && m<=12) mSel.value=m;
  refreshSolarDays();
  if (d>=1 && d<=+dSel.options[dSel.options.length-1].value) dSel.value=d;
}

function initBaziForm(){
  populateSolarDateSelects();
  fillShichenSelect(document.getElementById('bazi-shichen'), 6);   // 默认午时
  fillShichenSelect(document.getElementById('lunar-shichen'), 6);

  const caltypeRow = document.getElementById('bazi-caltype-row');
  const solarRow = document.getElementById('bazi-daterow');
  const lunarRow = document.getElementById('bazi-lunar-row');
  const solarShi = document.getElementById('bazi-shichen');
  const lunarShi = document.getElementById('lunar-shichen');
  const baziYear = document.getElementById('bazi-year');
  const baziMonth = document.getElementById('bazi-month');
  baziYear.onchange = refreshSolarDays;
  baziMonth.onchange = refreshSolarDays;
  caltypeRow.querySelectorAll('.seg').forEach(btn=>{
    btn.onclick = ()=>{
      caltypeRow.querySelectorAll('.seg').forEach(x=>x.classList.remove('on'));
      btn.classList.add('on');
      if (btn.dataset.caltype === 'lunar'){
        syncLunarFromSolar();           // 用当前新历选择初始化农历默认值
        solarRow.hidden = true; lunarRow.hidden = false;
        lunarShi.value = solarShi.value;   // 同步时辰到农历行
      } else {
        solarRow.hidden = false; lunarRow.hidden = true;
        solarShi.value = lunarShi.value;
      }
    };
  });
  initLunarPopup();
  initLunarPicker();
}

function initLunarPicker(){
  const ly = document.getElementById('lunar-year');
  const lm = document.getElementById('lunar-month');
  const ld = document.getElementById('lunar-day');
  const ll = document.getElementById('lunar-leap');
  if (!ly || !lm || !ld || !ll) return;
  for (let y=1900; y<=2100; y++){ const o=document.createElement('option'); o.value=y; o.textContent=y+'年'; ly.appendChild(o); }
  LUNAR_MONTHS.forEach((nm,i)=>{ const o=document.createElement('option'); o.value=i+1; o.textContent=nm; lm.appendChild(o); });
  syncLunarFromSolar();
  ly.onchange = ()=>{ refreshLeapOption(); refreshLunarDays(); };
  lm.onchange = ()=>{ refreshLeapOption(); refreshLunarDays(); };
  ll.onchange = refreshLunarDays;
  updateLunarTrigger();
  updateLunarPopupDays();
}
// 用当前新历日期初始化农历选择器（切到农历时保留所选日期的农历等价）
function syncLunarFromSolar(){
  const ly = document.getElementById('lunar-year');
  const lm = document.getElementById('lunar-month');
  const ld = document.getElementById('lunar-day');
  const ll = document.getElementById('lunar-leap');
  if (!ly || !lm || !ld || !ll) return;
  const yy = document.getElementById('bazi-year');
  const mm = document.getElementById('bazi-month');
  const dd = document.getElementById('bazi-day');
  if (!yy || !mm || !dd) return;
  const sy = +yy.value, sm = +mm.value, sd = +dd.value;
  const lo = window.calendar.solar2lunar(sy, sm, sd);
  if (!lo || lo === -1) return;
  ly.value = lo.lYear; lm.value = lo.lMonth; ll.checked = lo.isLeap;
  refreshLeapOption();
  refreshLunarDays();
  if (lo.lDay >= 1 && lo.lDay <= ld.options.length) ld.value = lo.lDay;
  updateLunarTrigger();
}
function refreshLeapOption(){
  const ly = document.getElementById('lunar-year');
  const lm = document.getElementById('lunar-month');
  const ll = document.getElementById('lunar-leap');
  const y = +ly.value, m = +lm.value;
  const hasLeap = window.calendar.leapMonth(y) === m;
  ll.disabled = !hasLeap;
  if (!hasLeap) ll.checked = false;
}
function refreshLunarDays(){
  const ly = document.getElementById('lunar-year');
  const lm = document.getElementById('lunar-month');
  const ld = document.getElementById('lunar-day');
  const ll = document.getElementById('lunar-leap');
  if (!ly || !lm || !ld || !ll) return;
  const y = +ly.value, m = +lm.value, isLeap = ll.checked;
  let days = isLeap ? window.calendar.leapDays(y) : window.calendar.monthDays(y, m);
  if (!(days >= 1)) days = 30;
  const prev = +ld.value;
  ld.innerHTML = '';
  for (let d=1; d<=days; d++){ const o=document.createElement('option'); o.value=d; o.textContent=lunarDayLabel(d); ld.appendChild(o); }
  if (prev >= 1 && prev <= days) ld.value = prev; else ld.value = days;
}

/* 农历选择器：单字段触发器 + 弹层（月显示正月…腊月，日显示初一…三十） */
function updateLunarTrigger(){
  const t = document.getElementById('lunar-trigger-text');
  if (!t) return;
  const ly = document.getElementById('lunar-year'), lm = document.getElementById('lunar-month'),
        ld = document.getElementById('lunar-day'), ll = document.getElementById('lunar-leap');
  if (!ly || !lm || !ld) return;
  const y = +ly.value, m = +lm.value, d = +ld.value;
  const leap = (ll && ll.checked) ? '闰' : '';
  t.textContent = `${y}年 ${leap}${LUNAR_MONTHS[m-1]} ${lunarDayLabel(d)}`;
}
function updateLunarPopupSel(){
  const ly = document.getElementById('lunar-year'), lm = document.getElementById('lunar-month'),
        ld = document.getElementById('lunar-day');
  const yl = document.getElementById('lp-year-list'),
        mg = document.getElementById('lp-month-grid'), dg = document.getElementById('lp-day-grid');
  if (yl) yl.querySelectorAll('.lp-year-item').forEach(b=> b.classList.toggle('sel', +b.dataset.y === +ly.value));
  if (mg) mg.querySelectorAll('.lp-month-item').forEach(b=> b.classList.toggle('sel', +b.dataset.m === +lm.value));
  if (dg) dg.querySelectorAll('.lp-day-item').forEach(b=> b.classList.toggle('sel', +b.dataset.d === +ld.value));
}
function updateLunarPopupDays(){
  const ld = document.getElementById('lunar-day'), grid = document.getElementById('lp-day-grid');
  if (!ld || !grid) return;
  grid.innerHTML = '';
  for (const opt of ld.options){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lp-day-item'; b.dataset.d = opt.value; b.textContent = opt.textContent;
    grid.appendChild(b);
  }
  updateLunarPopupSel();
}
function initLunarPopup(){
  const trigger = document.getElementById('lunar-trigger');
  const popup   = document.getElementById('lunar-popup');
  const yearList = document.getElementById('lp-year-list');
  const monthGrid = document.getElementById('lp-month-grid');
  const dayGrid = document.getElementById('lp-day-grid');
  if (!trigger || !popup || !yearList || !monthGrid || !dayGrid) return;

  // 年列表（1900–2100）
  yearList.innerHTML = '';
  for (let y = 1900; y <= 2100; y++){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lp-year-item'; b.dataset.y = y; b.textContent = y + '年';
    yearList.appendChild(b);
  }
  // 月网格（正月…腊月）
  monthGrid.innerHTML = '';
  LUNAR_MONTHS.forEach((nm, i)=>{
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lp-month-item'; b.dataset.m = i + 1; b.textContent = nm;
    monthGrid.appendChild(b);
  });

  function openPopup(){
    popup.hidden = false; trigger.setAttribute('aria-expanded', 'true');
    updateLunarPopupDays();
    const sel = yearList.querySelector('.sel');
    if (sel) sel.scrollIntoView({ block: 'center' });
  }
  function closePopup(){ popup.hidden = true; trigger.setAttribute('aria-expanded', 'false'); }

  yearList.addEventListener('click', e=>{
    const t = e.target.closest('.lp-year-item'); if (!t) return;
    document.getElementById('lunar-year').value = t.dataset.y;
    refreshLeapOption(); refreshLunarDays();
    updateLunarPopupSel(); updateLunarTrigger();
  });
  monthGrid.addEventListener('click', e=>{
    const t = e.target.closest('.lp-month-item'); if (!t) return;
    document.getElementById('lunar-month').value = t.dataset.m;
    refreshLeapOption(); refreshLunarDays();
    updateLunarPopupDays(); updateLunarTrigger();
  });
  dayGrid.addEventListener('click', e=>{
    const t = e.target.closest('.lp-day-item'); if (!t) return;
    document.getElementById('lunar-day').value = t.dataset.d;
    updateLunarPopupSel(); updateLunarTrigger();
  });
  document.getElementById('lunar-leap').addEventListener('change', ()=>{
    refreshLunarDays(); updateLunarPopupDays(); updateLunarTrigger();
  });
  trigger.addEventListener('click', openPopup);
  document.getElementById('lunar-popup-ok').addEventListener('click', closePopup);
  document.addEventListener('click', e=>{
    if (popup.hidden) return;
    if (!popup.contains(e.target) && e.target !== trigger && !trigger.contains(e.target)) closePopup();
  });
}

function renderBazi(){
  const calType = document.querySelector('#bazi-caltype-row .seg.on').dataset.caltype;
  let y, m, d, baziIsLeap = false;
  if (calType === 'lunar'){
    // 农历模式：直接读取农历年/月/日（含闰月），不再把公历日期误当农历
    const ly = document.getElementById('lunar-year');
    const lm = document.getElementById('lunar-month');
    const ld = document.getElementById('lunar-day');
    const ll = document.getElementById('lunar-leap');
    y = +ly.value; m = +lm.value; d = +ld.value; baziIsLeap = ll.checked;
    const cv = window.calendar.lunar2solar(y, m, d, baziIsLeap);
    if (!cv || cv === -1){ alert('农历日期不存在（该月无此日，或本年无此闰月）'); return; }
  } else {
    const yy = document.getElementById('bazi-year');
    const mm = document.getElementById('bazi-month');
    const dd = document.getElementById('bazi-day');
    if (!yy || !mm || !dd){ alert('请选择出生日期'); return; }
    y = +yy.value; m = +mm.value; d = +dd.value;
  }
  const timeSel = (calType === 'lunar' ? document.getElementById('lunar-shichen') : document.getElementById('bazi-shichen'));
  const sc = timeSel ? (+timeSel.value) : 6;
  const shm = shichenToHM(sc);
  const gender = document.querySelector('input[name="gender"]:checked').value;
  const trueSolar = document.getElementById('bazi-truesolar').checked;
  const zi = document.getElementById('bazi-zi').checked;
  const lng = parseFloat(document.getElementById('bazi-longitude').value);
  const b = computeBazi(y, m, d, shm[0], shm[1], gender,
    { calType, trueSolar, longitude: isNaN(lng) ? 116.4 : lng, ziType: zi ? 'traditional' : 'modern', isLeap: baziIsLeap });
  window.lastBazi = b;
  const box = document.getElementById('bazi-result');

  if (b.error){ box.innerHTML = `<p class="hint">${b.error}</p>`; const _hs=document.getElementById('bazi-head-slot'); if(_hs) _hs.innerHTML=''; if (document.getElementById('math-subtabs')) renderBaziMath(); return; }

  // 四柱（年/月/日/时）+ 当前大运/当前流年：统一为「柱」并入出生日期信息卡片。
  // 各柱去线框，仅日柱保留高亮；天干十神标注在天干上方（日柱不标）；
  // 地支藏干纵向排并标注对应十神；大运柱仅当已起运时显示。
  const dm = b.dayMaster, dmWx = b.dayMasterWx;
  const dayGan = b.dayMaster, dayZhi = b.day[1], monthZhi = b.month[1];
  const kwBranches = kongwangBranches(dayGan, dayZhi);
  const makePillar = (role, gz, tg, isDay) => {
    const gan = gz[0], zhi = gz[1];
    const cang = (HIDDEN[zhi] || []).map(g => {
      const ss = shiShen(dm, dmWx, g, GAN_WX[g]);
      return { char:g, wx:GAN_WX[g], ss };
    });
    return {
      role,
      roleLabel: isDay ? (gender==='male' ? '乾造' : '坤造') : role,
      gan, zhi, ganWx: GAN_WX[gan], zhiWx: ZHI_WX[zhi],
      ganSS: (!isDay && tg.gan) ? tg.gan : '',
      cang,
      cs: changshengOf(dayGan, zhi),
      kw: kwBranches.includes(zhi) ? '空' : '',
      sha: shenshaOf(zhi, gan, dayGan, dayZhi, monthZhi),
      isDay
    };
  };
  const pillarData = [
    makePillar('年柱', b.year, b.tenGods.year, false),
    makePillar('月柱', b.month, b.tenGods.month, false),
    makePillar('日柱', b.day, b.tenGods.day, true),
    makePillar('时柱', b.hour, b.tenGods.hour, false)
  ];
  if (b.startedDayun) pillarData.push(makePillar('大运', b.curDayunGz, b.tenGods.dayun, false));
  pillarData.push(makePillar('流年', b.liuNianGz, b.tenGods.liuNian, false));
  const dayFlags = pillarData.map(p => p.isDay);
  const gCell = (html, i, extra='') => `<div class="g-cell${dayFlags[i]?' is-day':''}${extra?' '+extra:''}">${html}</div>`;
  const gRow = (cells, cls) => `<div class="g-row ${cls}">${cells.join('')}</div>`;
  const roleCells = pillarData.map((p,i)=>gCell(p.isDay?`<span class="day-pill">${p.role}</span>`:p.role,i));
  const ssCells = pillarData.map((p,i)=>gCell(p.isDay?`<span class="zao-tag">${gender==='male'?'乾造':'坤造'}</span>`:(p.ganSS||''),i));
  const gzCells = pillarData.map((p,i)=>gCell(`<span class="wx-${p.ganWx}">${p.gan}</span><span class="wx-${p.zhiWx}">${p.zhi}</span>`,i));
  const cangCells = pillarData.map((p,i)=>gCell(p.cang.map(c=>`<span class="cang-item"><b class="wx-${c.wx}">${c.char}</b><i class="cang-ss">${c.ss}</i></span>`).join(''),i));
  const csCells = pillarData.map((p,i)=>gCell(p.cs||'',i));
  const kwCells = pillarData.map((p,i)=>gCell(p.kw||'',i, p.kw?'kw-on':''));
  const shaCells = pillarData.map((p,i)=>gCell(p.sha.map(s=>`<span class="sha-tag">${s}</span>`).join(''),i));
  const pillarsHtml = gRow(roleCells,'g-role')+gRow(ssCells,'g-ss')+gRow(gzCells,'g-gz')+gRow(cangCells,'g-cang')+gRow(csCells,'g-cs')+gRow(kwCells,'g-kw')+gRow(shaCells,'g-sha');

  const maxWx = Math.max(1, ...Object.values(b.wx));
  const wxRows = ['wood','fire','earth','metal','water'].map(w=>{
    const pct = Math.max(6, Math.round(b.wx[w]/maxWx*100));
    return `<div class="wx-row">
      <span class="wx-name">${WX_NAME[w]}</span>
      <div class="wx-track"><div class="wx-fill wx-${w}" style="width:${pct}%"></div></div>
      <span class="wx-num">${b.wx[w]}</span>
    </div>`;
  }).join('');
  // 格局分析
  const HIDDEN_MAP2 = {子:['癸'],丑:['己','癸','辛'],寅:['甲','丙','戊'],卯:['乙'],辰:['戊','乙','癸'],巳:['丙','庚','戊'],午:['丁','己'],未:['己','丁','乙'],申:['庚','壬','戊'],酉:['辛'],戌:['戊','辛','丁'],亥:['壬','甲']};
  const GE_JU_SS2 = {'甲':{甲:'比肩',乙:'劫财',丙:'食神',丁:'伤官',戊:'偏财',己:'正财',庚:'七杀',辛:'正官',壬:'偏印',癸:'正印'},'乙':{甲:'劫财',乙:'比肩',丙:'伤官',丁:'食神',戊:'正财',己:'偏财',庚:'正官',辛:'七杀',壬:'正印',癸:'偏印'},'丙':{甲:'偏印',乙:'正印',丙:'比肩',丁:'劫财',戊:'食神',己:'伤官',庚:'偏财',辛:'正财',壬:'七杀',癸:'正官'},'丁':{甲:'正印',乙:'偏印',丙:'劫财',丁:'比肩',戊:'伤官',己:'食神',庚:'正财',辛:'偏财',壬:'正官',癸:'七杀'},'戊':{甲:'七杀',乙:'正官',丙:'偏印',丁:'正印',戊:'比肩',己:'劫财',庚:'食神',辛:'伤官',壬:'偏财',癸:'正财'},'己':{甲:'正官',乙:'七杀',丙:'正印',丁:'偏印',戊:'劫财',己:'比肩',庚:'伤官',辛:'食神',壬:'正财',癸:'偏财'},'庚':{甲:'偏财',乙:'正财',丙:'七杀',丁:'正官',戊:'偏印',己:'正印',庚:'比肩',辛:'劫财',壬:'食神',癸:'伤官'},'辛':{甲:'正财',乙:'偏财',丙:'正官',丁:'七杀',戊:'正印',己:'偏印',庚:'劫财',辛:'比肩',壬:'伤官',癸:'食神'},'壬':{甲:'食神',乙:'伤官',丙:'偏财',丁:'正财',戊:'七杀',己:'正官',庚:'偏印',辛:'正印',壬:'比肩',癸:'劫财'},'癸':{甲:'伤官',乙:'食神',丙:'正财',丁:'偏财',戊:'正官',己:'七杀',庚:'正印',辛:'偏印',壬:'劫财',癸:'比肩'}};
  const monthZhi3 = b.month ? b.month[1] : '';
  const benQi3 = HIDDEN_MAP2[monthZhi3] ? HIDDEN_MAP2[monthZhi3][0] : '';
  const geJu3 = (benQi3 && b.dayMaster && GE_JU_SS2[b.dayMaster]) ? GE_JU_SS2[b.dayMaster][benQi3] || '' : '';
  const geJu3Text = geJu3 ? `月令「${monthZhi3}」藏干「${benQi3}」，为日主「${b.dayMaster}」之「${geJu3}」，是为「${geJu3}格」。` : '';

  const dayunHtml = b.fortuneLines.map((l, i)=>{
    const gan = l.gz[0], zhi = l.gz[1];
    const ganWx = GAN_WX[gan], zhiWx = ZHI_WX[zhi];
    const ganSS = pillarTG(b.dayMaster, GAN_WX[b.dayMaster], l.gz).gan;
    const cang = (HIDDEN[zhi]||[]).map(g => ({ char:g, wx:GAN_WX[g], ss: shiShen(b.dayMaster, GAN_WX[b.dayMaster], g, GAN_WX[g]) }));
    return `<div class="dayun-item ${l.isXi?'lucky':(l.isJi?'warn':'flat')}" data-idx="${i}">
      <div class="du-age">${l.age}岁起</div>
      <div class="du-ss">${ganSS}</div>
      <div class="du-gz"><span class="wx-${ganWx}">${gan}</span><span class="wx-${zhiWx}">${zhi}</span></div>
      <div class="du-cang">${cang.map(c=>`<span class="cang-item"><span class="wx-${c.wx}">${c.char}</span><span class="cang-ss">${c.ss}</span></span>`).join('')}</div>
    </div>`;
  }).join('');

  const notesHtml = (b.notes && b.notes.length)
    ? `<!-- ⑯ 备注 卡片 --><div class="analysis-block"><h3><i class="ico"></i>备注</h3><div class="notes">${b.notes.map(n=>`<span>${n}</span>`).join('')}</div></div>` : '';

  // 进阶批断 HTML（神煞 / 纳音 / 刑冲合害 / 调候 / 格局精断（含十神格局） / 十神组合 / 用神分层 / 六亲 / 流年交互）
  const adv = b.advanced || {};
  const advNayinItems = adv.nayinItems || [];
  const advNayinHtml = advNayinItems.length ? `<!-- ⑫ 纳音五行 卡片 --><div class="analysis-block"><h3><i class="ico"></i>纳音五行</h3><div class="nayin-list">${advNayinItems.map(x=>`<div class="nayin-item"><div class="nayin-head"><b>${x.role} · ${x.name}</b><span class="nayin-gong">${x.gong}</span></div><p class="nayin-desc">${x.desc}</p></div>`).join('')}</div></div>` : '';
  const advShaDesc = adv.shenShaDesc || [];
  const advShaHtml = advShaDesc.length ? `<!-- ⑪ 神煞总览 卡片 --><div class="analysis-block"><h3><i class="ico"></i>神煞总览</h3><div class="chips">${adv.shenShaAll.map(s=>`<span class="sha-chip">${s}</span>`).join('')}</div><div class="sha-desc">${advShaDesc.map(x=>`<div class="sha-row"><span class="sha-tag sha-${x.typCls}">${x.typ}</span><b>${x.name}</b>：${x.desc}</div>`).join('')}</div></div>` : '';
  const advRelItems = adv.relItems || [];
  const advRelHtml = advRelItems.length ? `<!-- ⑬ 地支关系·刑冲合害破 卡片 --><div class="analysis-block"><h3><i class="ico"></i>地支关系 · 刑冲合害破</h3><div class="adv-list">${advRelItems.map(x=>`<div class="adv-item adv-item-2"><span class="adv-main">${x.text}</span><span class="adv-sub">${x.info}</span></div>`).join('')}</div></div>` : '';
  const advGeHtml = (geJu3Text || (adv.geJuJing && adv.geJuJing.length))
    ? `<!-- ② 格局精断 卡片 --><div class="analysis-block"><h3><i class="ico"></i>格局精断</h3>`
      + (geJu3Text ? `<p>${geJu3Text}</p>` : '')
      + (adv.geJuJing && adv.geJuJing.length ? `<div class="adv-list">${adv.geJuJing.map(x=>`<div class="adv-item">${x}</div>`).join('')}</div>` : '')
      + `</div>`
    : '';
  const advYongHtml = `<!-- ③ 用神取用 卡片 --><div class="analysis-block"><h3><i class="ico"></i>用神取用</h3><p>${adv.tiaohou||''}</p><div class="adv-list">${(adv.yongShen||[]).map(x=>`<div class="adv-item">${x}</div>`).join('')}</div></div>`;
  const advComboHtml = (adv.combos && adv.combos.length) ? `<!-- ④ 十神组合 卡片 --><div class="analysis-block"><h3><i class="ico"></i>十神组合</h3><div class="adv-list">${adv.combos.map(x=>`<div class="adv-item">${x}</div>`).join('')}</div></div>` : '';
  const advLq = adv.liuQin || {};
  const advLqHtml = `<!-- ⑭ 六亲缘份 卡片 --><div class="analysis-block"><h3><i class="ico"></i>六亲缘份</h3><div class="adv-list"><div class="adv-item">${advLq.父母||''}</div><div class="adv-item">${advLq.兄弟||''}</div><div class="adv-item">${advLq.子女||''}</div><div class="adv-item">${advLq.夫妻||''}</div></div></div>`;
  const advLnItems = adv.liuNianDetail || [];
  const liuNianBlock = advLnItems.length
    ? `<!-- ⑥ 流年详批 卡片 --><div class="analysis-block"><h3><i class="ico"></i>流年详批（${b.liuNianYear}年）</h3><p>${b.liuNianDesc}</p><p class="adv-hint">流年地支与命局、大运地支的交互，揭示当年人际、变动与吉凶引动。</p><div class="adv-list">${advLnItems.map(x=>`<div class="adv-item adv-item-2"><span class="adv-main">${x.text}</span><span class="adv-sub">${x.info}</span></div>`).join('')}</div></div>`
    : `<!-- ⑥ 流年详批 卡片 --><div class="analysis-block"><h3><i class="ico"></i>流年详批（${b.liuNianYear}年）</h3><p>${b.liuNianDesc}</p></div>`;
  const advHtml = advShaHtml + advNayinHtml + advRelHtml + advLqHtml;

  const headSlot = document.getElementById('bazi-head-slot');
  if (headSlot) headSlot.innerHTML = `<div class="bazi-head-card"><div class="pillars-scroll"><div class="pillars-grid">${pillarsHtml}</div></div></div>`;
  box.innerHTML = `
    <div class="analysis-block">
      <!-- ① 日主强弱 · 喜忌神 卡片 -->
      <h3><i class="ico"></i>日主强弱 · 喜忌神</h3>
      <p>日主 <b>${b.dayMaster}</b>（${WX_NAME[b.dayMasterWx]}）综合参考评分 <b>${b.score}</b>，判定为 <b class="tag-${b.strong?'strong':'weak'}">${b.strengthLabel}</b>。</p>
      <div class="chips">
        <span class="chip xi">喜用神 · ${b.xiNames.join('、')}</span>
        <span class="chip ji">忌神 · ${b.jiNames.join('、')}</span>
      </div>
      <div class="wx-chart">${wxRows}</div>
    </div>
    <div class="analysis-block">
      <!-- ①补 八字数理（内联）卡片 -->
      <h3><i class="ico"></i>八字数理（基于本命盘）</h3>
      <div id="bazi-math-inline"></div>
    </div>
    ${advGeHtml}
    ${advYongHtml}
    ${advComboHtml}
    <div class="analysis-block">
      <!-- ⑤ 大运走势 卡片 -->
      <h3><i class="ico"></i>大运走势（${b.forward?'顺行':'逆行'} · ${b.qiYun.years}岁${b.qiYun.months}个月起运）</h3>
      <div class="dayun-list">${dayunHtml}</div>
      <div class="dayun-detail" id="dayun-detail"></div>
    </div>
    ${liuNianBlock}
    <div class="analysis-block">
      <!-- ⑦ 性格心性 卡片 -->
      <h3><i class="ico"></i>性格心性</h3>
      <p>${b.personality}</p>
    </div>
    <div class="analysis-block">
      <!-- ⑧ 财运趋势 卡片 -->
      <h3><i class="ico"></i>财运趋势</h3>
      <p>${b.wealth}</p>
    </div>
    <div class="analysis-block">
      <!-- ⑨ 事业官运 卡片 -->
      <h3><i class="ico"></i>事业官运</h3>
      <p>${b.career}</p>
    </div>
    <div class="analysis-block">
      <!-- ⑩ 姻缘婚姻 卡片 -->
      <h3><i class="ico"></i>姻缘婚姻</h3>
      <p>${b.marriage}</p>
    </div>
    ${advHtml}
    <div class="analysis-block">
      <!-- ⑮ 袁天罡称骨 卡片 -->
      <h3><i class="ico"></i>袁天罡称骨</h3>
      <div class="chengu">
        <div class="chengu-weight">骨重 <b>${b.chengu.liang>0?b.chengu.liang+'两':''}${b.chengu.qian}钱</b></div>
        <div class="chengu-detail">年柱 ${b.chengu.year}钱 · 月 ${b.chengu.month}钱 · 日 ${b.chengu.day}钱 · 时辰 ${b.chengu.hour}钱</div>
        <blockquote class="chengu-poem">${b.chengu.poem}</blockquote>
      </div>
    </div>
    ${notesHtml}
    <!-- ⑰ 免责声明 卡片 -->
    <div class="analysis-block disclaimer-block">
      <p class="disclaimer">${b.disclaimer}</p>
    </div>`;

  // 运程流年：大运左右滑动，点击展开该步大运的十年流年与批断
  const dayunList = box.querySelector('.dayun-list');
  if (dayunList){
    const items = dayunList.querySelectorAll('.dayun-item');
    const selectDayun = (idx)=>{
      items.forEach(x=>x.classList.remove('active'));
      if (items[idx]) items[idx].classList.add('active');
      showDayunDetail(b, idx);
    };
    items.forEach((el, i)=> el.onclick = ()=> selectDayun(i));
    if (b.fortuneLines.length) selectDayun(Math.min(b.activeDayunIdx, b.fortuneLines.length - 1));
    else { const d = document.getElementById('dayun-detail'); if (d) d.hidden = true; }
  }

  // 同步刷新数理分析里的八字数理（面板内联 + 数理分析页）
  renderBaziMath();
}

// 渲染选中大运的十年流年与批断；点击某流年框即在「十年流年」下方显示该年批断
function showDayunDetail(b, idx){
  const detail = document.getElementById('dayun-detail');
  if (!detail) return;
  const l = b.fortuneLines[idx];
  if (!l){ detail.hidden = true; return; }
  const liuNianHtml = l.liuNian.map((ln, k)=>`
    <div class="ln-item ${k===0?'active':''}" data-k="${k}">
      <div class="ln-gz">${ln.gz}</div>
      <div class="ln-age">${ln.age}岁</div>
      <div class="ln-year">${ln.year}</div>
    </div>`).join('');
  detail.innerHTML = `
    <div class="dd-head">${l.gz} 大运（${l.age}岁起） · ${l.tag}</div>
    <div class="dd-section">
      <div class="dd-label">大运批断</div>
      <p class="dd-pidian">${l.desc}</p>
    </div>
    <div class="dd-section">
      <div class="dd-label">十年流年（点击查看流年批断）</div>
      <div class="ln-list" id="ln-list">${liuNianHtml}</div>
      <p class="dd-pidian" id="ln-pidian"></p>
    </div>`;
  detail.hidden = false;
  const lnList = detail.querySelector('#ln-list');
  const lnPid = detail.querySelector('#ln-pidian');
  const selectLn = (k)=>{
    lnList.querySelectorAll('.ln-item').forEach(x=>x.classList.remove('active'));
    const el = lnList.querySelector('.ln-item[data-k="'+k+'"]');
    if (el) el.classList.add('active');
    lnPid.textContent = (l.liuNian[k] && l.liuNian[k].desc) ? l.liuNian[k].desc : '';
  };
  lnList.querySelectorAll('.ln-item').forEach(el=>{ el.onclick = ()=> selectLn(+el.dataset.k); });
  selectLn(0);
}

/* ===================================================================
 * 四柱反推（网格窗体版）
 * =================================================================== */
const REV_STEMS = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const REV_YANG = new Set(['甲','丙','戊','庚','壬']);
const REV_WU_HU = {甲:2,己:2,乙:4,庚:4,丙:6,辛:6,丁:8,壬:8,戊:0,癸:0};
const REV_WU_SHU = {甲:0,己:0,乙:2,庚:2,丙:4,辛:4,丁:6,壬:6,戊:8,癸:8};
let revData = { yearGan:'', yearZhi:'', monthGz:'', dayGan:'', dayZhi:'', hourGz:'' };

function revPick(target){
  const overlay = document.getElementById('rev-picker-overlay');
  const wrap = document.getElementById('rev-grid-wrap');
  overlay._target = target; overlay._gan = '';
  if (target==='month'){
    const g = revData.yearGan; if (!g){ alert('请先选年柱'); return; }
    const st = REV_WU_HU[g]; const brs = ['寅','卯','辰','巳','午','未','申','酉','戌','亥','子','丑'];
    const list = []; for (let i=0;i<12;i++) list.push(REV_STEMS[(st+i)%10]+brs[i]);
    showGrid(wrap, list, v => { revData.monthGz = v; updateRevButtons(); hideRevPicker(); });
    overlay.hidden = false; return;
  }
  if (target==='hour'){
    const g = revData.dayGan; if (!g){ alert('请先选日柱'); return; }
    const st = REV_WU_SHU[g]; const brs = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
    const list = []; for (let i=0;i<12;i++) list.push(REV_STEMS[(st+i)%10]+brs[i]);
    showGrid(wrap, list, v => { revData.hourGz = v; updateRevButtons(); hideRevPicker(); });
    overlay.hidden = false; return;
  }
  showGrid(wrap, REV_STEMS, v => {
    overlay._gan = v;
    const isYang = REV_YANG.has(v);
    showGrid(wrap, isYang ? ['子','寅','辰','午','申','戌'] : ['丑','卯','巳','未','酉','亥'], v2 => {
      if (target==='year'){ revData.yearGan = overlay._gan; revData.yearZhi = v2; }
      else { revData.dayGan = overlay._gan; revData.dayZhi = v2; }
      updateRevButtons(); hideRevPicker();
    });
  });
  overlay.hidden = false;
}
function showGrid(wrap, list, onPick){
  wrap.innerHTML = list.map(v => '<button type="button" class="rev-g-i">'+v+'</button>').join('');
  wrap.querySelectorAll('.rev-g-i').forEach(el => { el.onclick = function(){ onPick(this.textContent); }; });
}
function hideRevPicker(){ document.getElementById('rev-picker-overlay').hidden = true; }

function updateRevButtons(){
  document.getElementById('rev-year-btn').textContent = revData.yearGan ? revData.yearGan+revData.yearZhi : '年柱';
  document.getElementById('rev-year-btn').className = 'rev-p-btn' + (revData.yearGan?' have':'');
  document.getElementById('rev-month-btn').textContent = revData.monthGz || '月柱';
  document.getElementById('rev-month-btn').className = 'rev-p-btn' + (revData.monthGz?' have':'');
  document.getElementById('rev-day-btn').textContent = revData.dayGan ? revData.dayGan+revData.dayZhi : '日柱';
  document.getElementById('rev-day-btn').className = 'rev-p-btn' + (revData.dayGan?' have':'');
  document.getElementById('rev-hour-btn').textContent = revData.hourGz || '时柱';
  document.getElementById('rev-hour-btn').className = 'rev-p-btn' + (revData.hourGz?' have':'');
}

function initReverseGrid(){
  document.getElementById('rev-picker-cancel').onclick = hideRevPicker;
  document.getElementById('rev-picker-overlay').onclick = function(e){ if (e.target === this) hideRevPicker(); };
  document.getElementById('rev-year-btn').onclick = function(){ revPick('year'); };
  document.getElementById('rev-month-btn').onclick = function(){ revPick('month'); };
  document.getElementById('rev-day-btn').onclick = function(){ revPick('day'); };
  document.getElementById('rev-hour-btn').onclick = function(){ revPick('hour'); };
  document.getElementById('reverse-btn').onclick = function(){
    const year = revData.yearGan ? revData.yearGan+revData.yearZhi : null;
    const month = revData.monthGz || null;
    const day = revData.dayGan ? revData.dayGan+revData.dayZhi : null;
    const hour = revData.hourGz || null;
    if (!year && !month && !day && !hour){ document.getElementById('reverse-result').innerHTML = '<p class="hint">请至少选择一柱。</p>'; return; }
    let ys = parseInt(document.getElementById('rev-ys').value, 10) || 1900;
    let ye = parseInt(document.getElementById('rev-ye').value, 10) || new Date().getFullYear();
    if (ys > ye){ let t=ys; ys=ye; ye=t; }
    const box = document.getElementById('reverse-result');
    box.innerHTML = '<p class="hint">\u63a8\u7b97\u4e2d\u2026</p>';
    setTimeout(function(){
      const r = BaziReverse.reverseBazi({ year:year, month:month, day:day, hour:hour }, { ys:ys, ye:ye, ziType:'modern' }, window.calendar);
      if (r.error){ box.innerHTML = '<p class="hint">请至少输入一柱。</p>'; return; }
      const seen = new Set();
      const merged = [];
      for (let i=0;i<r.results.length;i++){
        const it = r.results[i];
        const k = it.y+'-'+it.m+'-'+it.d;
        if (!seen.has(k)){ seen.add(k); merged.push(it); }
      }
      if (merged.length === 0){ box.innerHTML = '<p class="hint">未找到匹配的数据。</p>'; return; }
      const noteHtml = '';
      box.innerHTML = '<div class="rev-hint">找到 '+merged.length+' 个结果：</div>'+noteHtml+'<div class="rev-list">' +
        merged.map(function(it){ return '<button type="button" class="rev-item" data-y="'+it.y+'" data-m="'+it.m+'" data-d="'+it.d+'" data-h="'+(it.hour!==null?it.hour:'')+'">'+it.y+'/'+it.m+'/'+it.d+(it.hour!==null?' '+it.hour+'\u65f6':'')+(it.shifted?' \u591c\u5b50':'')+'</button>'; }).join('') +
        '</div>';
      box.querySelectorAll('.rev-item').forEach(function(el){
        el.onclick = function(){
          setBaziDateSelects(+el.dataset.y, +el.dataset.m, +el.dataset.d);
          if (el.dataset.h !== '' && el.dataset.h != null){
            const h = +el.dataset.h;
            const sc = (h === 23 ? 0 : Math.floor((h + 1) / 2));
            const ss = document.getElementById('bazi-shichen');
            if (ss) ss.value = sc;
          }
          renderBazi();
          var rt = document.getElementById('reverse-toggle');
          document.getElementById('reverse-box').hidden = true;
          if (rt) rt.setAttribute('aria-expanded','false');
        };
      });
    }, 20);
  };
}

/* ===================================================================
 * 黄历（老黄历 / 通书）
 * 依据日干支、节气月建推导：建除十二神、宜忌、冲煞、值神黄黑道、
 * 彭祖百忌、吉神方位、二十八宿值日。
 * =================================================================== */
const BRANCH_NUM = {'子':0,'丑':1,'寅':2,'卯':3,'辰':4,'巳':5,'午':6,'未':7,'申':8,'酉':9,'戌':10,'亥':11};

// 建除十二神：神名 / 值神 / 黄黑道 / 宜 / 忌
const JIANCHU = [
  {shen:'建', star:'青龙', lu:'黄', yi:['出行','祈福','动土','订盟','纳采','嫁娶','移徙','入宅'], ji:['掘井','乘船','开仓','修仓库']},
  {shen:'除', star:'明堂', lu:'黄', yi:['祭祀','解除','沐浴','整容','剃头','疗病','出行','移徙'], ji:['求官','上任','远行','嫁娶','开市']},
  {shen:'满', star:'天刑', lu:'黑', yi:['祭祀','祈福','开市','交易','立券','纳财','造仓'], ji:['动土','移徙','入宅','安葬','破土']},
  {shen:'平', star:'朱雀', lu:'黑', yi:['祭祀','修饰垣墙','平治道涂'], ji:['祈福','求嗣','词讼','栽种','嫁娶','出行']},
  {shen:'定', star:'金匮', lu:'黄', yi:['祭祀','祈福','嫁娶','造屋','装修','入宅','安香','安葬','交易'], ji:['词讼','出行','医疗','交涉','纳畜']},
  {shen:'执', star:'天德', lu:'黄', yi:['造屋','收购','修造','嫁娶','捕捉','纳财','立券'], ji:['开市','移徙','出行','入宅','求医']},
  {shen:'破', star:'白虎', lu:'黑', yi:['破屋坏垣','求医治病','解除'], ji:['嫁娶','出行','签约','交涉','开市','动土','安葬']},
  {shen:'危', star:'玉堂', lu:'黄', yi:['安床','祭祀','祈福','捕捉','入殓','成服'], ji:['登高','出行','乘船','入宅','嫁娶','移徙']},
  {shen:'成', star:'天牢', lu:'黑', yi:['结婚','开市','入学','安床','动土','出行','交易','立契','纳财'], ji:['词讼','诉讼','争端']},
  {shen:'收', star:'玄武', lu:'黑', yi:['收购','纳财','嫁娶','入仓','捕捉','纳畜'], ji:['放债','新船下水','出行','安葬']},
  {shen:'开', star:'司命', lu:'黄', yi:['祭祀','祈福','入学','开市','动土','出行','求医'], ji:['安葬','嫁娶','放债']},
  {shen:'闭', star:'勾陈', lu:'黑', yi:['筑堤','埋穴','补垣','安葬','纳财'], ji:['开市','出行','求医','手术','疗病']}
];

// 彭祖百忌（日干 / 日支）
const PENGZU_GAN = {
  '甲':'甲不开仓财物耗散','乙':'乙不栽植千株不长','丙':'丙不修灶必见灾殃','丁':'丁不剃头头必生疮',
  '戊':'戊不受田田主不祥','己':'己不破券二比并亡','庚':'庚不经络织机虚张','辛':'辛不合酱主人不尝',
  '壬':'壬不汲水更难提防','癸':'癸不词讼理弱敌强'
};
const PENGZU_ZHI = {
  '子':'子不问卜自惹祸殃','丑':'丑不冠带主不还乡','寅':'寅不祭祀神鬼不尝','卯':'卯不穿井水泉不香',
  '辰':'辰不哭泣必主重丧','巳':'巳不远行财物伏藏','午':'午不苫盖屋主更张','未':'未不服药毒气入肠',
  '申':'申不安床鬼祟入房','酉':'酉不会客醉坐颠狂','戌':'戌不吃犬作怪上床','亥':'亥不嫁娶不利新郎'
};

// 六冲地支 / 地支生肖
const CHONG = {'子':'午','丑':'未','寅':'申','卯':'酉','辰':'戌','巳':'亥','午':'子','未':'丑','申':'寅','酉':'卯','戌':'辰','亥':'巳'};
const BRANCH_ANIMAL = {'子':'鼠','丑':'牛','寅':'虎','卯':'兔','辰':'龙','巳':'蛇','午':'马','未':'羊','申':'猴','酉':'鸡','戌':'狗','亥':'猪'};
// 三合局 → 煞方
const SANHE_SHA = {'申':'南','子':'南','辰':'南','亥':'西','卯':'西','未':'西','寅':'北','午':'北','戌':'北','巳':'东','酉':'东','丑':'东'};
// 喜神 / 财神 方位（按日干）
const XISHEN = {'甲':'东北','己':'东北','乙':'西北','庚':'西北','丙':'西南','辛':'西南','丁':'正南','壬':'正南','戊':'东南','癸':'东南'};
const CAISHEN = {'甲':'东北','乙':'东北','丙':'西南','丁':'西南','戊':'正北','己':'正北','庚':'正东','辛':'正东','壬':'正南','癸':'正南'};
// 二十八宿（值日星宿）；锚点：2000-01-07 为角宿（公开实现常用基准）
const XINGXIU = ['角','亢','氐','房','心','尾','箕','斗','牛','女','虚','危','室','壁','奎','娄','胃','昴','毕','觜','参','井','鬼','柳','星','张','翼','轸'];
const XINGXIU_FULL = ['角木蛟','亢金龙','氐土貉','房日兔','心月狐','尾火虎','箕水豹','斗木獬','牛金牛','女土蝠','虚日鼠','危月燕','室火猪','壁水貐','奎木狼','娄金狗','胃土彘','昴日鸡','毕月乌','觜火猴','参水猿','井木犴','鬼金羊','柳土獐','星日马','张月鹿','翼火蛇','轸水蚓'];

function getXingXiuIdx(y, m, d){
  const t = Date.UTC(y, m-1, d);
  const base = Date.UTC(2000, 0, 7);
  const diff = Math.round((t - base) / 86400000);
  return ((diff % 28) + 28) % 28;
}

function computeHuangli(y, m, d){
  const o = calendar.solar2lunar(y, m, d);
  const dayGZ = o.gzDay;
  const stem = dayGZ[0], branch = dayGZ[1];
  const monthBranch = o.gzMonth[1];                 // 节气月建（月支）
  const jcIdx = (BRANCH_NUM[branch] - BRANCH_NUM[monthBranch] + 12) % 12;
  const jc = JIANCHU[jcIdx];
  const chongBranch = CHONG[branch];
  let astro = '';
  try { astro = calendar.toAstro(m, d); } catch(e){}
  return {
    lunar: o, stem, branch, dayGZ,
    jc,
    chong: { animal: BRANCH_ANIMAL[chongBranch], branch: chongBranch },
    sha: SANHE_SHA[branch],
    xishen: XISHEN[stem], caishen: CAISHEN[stem],
    xingxiu: XINGXIU[getXingXiuIdx(y, m, d)],
    xingxiuFull: XINGXIU_FULL[getXingXiuIdx(y, m, d)],
    pengzu: [PENGZU_GAN[stem], PENGZU_ZHI[branch]],
    astro
  };
}

const LIUHE = {'子':'丑','丑':'子','寅':'亥','亥':'寅','卯':'戌','戌':'卯','辰':'酉','酉':'辰','巳':'申','申':'巳','午':'未','未':'午'};
const SANHE = {'申':['子','辰'],'子':['申','辰'],'辰':['申','子'],'亥':['卯','未'],'卯':['亥','未'],'未':['亥','卯'],'寅':['午','戌'],'午':['寅','戌'],'戌':['寅','午'],'巳':['酉','丑'],'酉':['巳','丑'],'丑':['巳','酉']};
const WU_SHUN_DUN = {'甲':0,'己':0,'乙':2,'庚':2,'丙':4,'辛':4,'丁':6,'壬':6,'戊':8,'癸':8}; // 五鼠遁子时天干索引

function hourGrade(dayStem, dayBranch, hourBranch){
  // 时辰与日支六合/三合 → 吉；相冲 → 凶；其他 → 平
  const b = hourBranch;
  const d = dayBranch;
  if (b === d) return { grade:'平', cls:'mid' };
  if (LIUHE[b] === d || LIUHE[d] === b) return { grade:'吉', cls:'good' };
  if (SANHE[b] && SANHE[b].includes(d)) return { grade:'吉', cls:'good' };
  if (CHONG[b] === d || CHONG[d] === b) return { grade:'凶', cls:'bad' };
  return { grade:'平', cls:'mid' };
}

function renderHuangliDetail(y, m, d){
  const h = computeHuangli(y, m, d);
  const o = h.lunar;
  const luTag = h.jc.lu === '黄'
    ? '<span class="lu-yellow">黄道吉</span>'
    : '<span class="lu-black">黑道凶</span>';
  const yi = h.jc.yi.map(x => `<span class="act yi">${x}</span>`).join('');
  const ji = h.jc.ji.map(x => `<span class="act ji">${x}</span>`).join('');
  const wxText = `${WX_NAME[GAN_WX[h.stem]]}${WX_NAME[ZHI_WX[h.branch]]}`;
  const inlineDate = document.getElementById('hl-date-inline');
  if (inlineDate) inlineDate.textContent = `${y}年${m}月${d}日`;
  const lunarInline = document.getElementById('hl-lunar-inline');
  if (lunarInline) lunarInline.textContent = `${o.gzYear}年 ${o.IMonthCn}${o.IDayCn}${o.isLeap ? '（闰）' : ''}`;

  // === 摘要卡片 ===
  const isGood = h.jc.lu === '黄';
  const yiCount = h.jc.yi.length;
  const jiCount = h.jc.ji.length;
  const summaryCard = `<div class="hl-summary">
    <div class="hls-top">
      <span class="hls-badge ${isGood?'good':'bad'}">${isGood?'黄道吉日':'黑道凶日'}</span>
      <span class="hls-stat">宜${yiCount}事 ｜ 忌${jiCount}事</span>
    </div>
    <div class="hls-tags">
      <span class="hls-tag">冲${h.chong.animal}（${h.chong.branch}）煞${h.sha}</span>
      <span class="hls-tag">${h.jc.shen}日 · ${h.jc.star}</span>
      <span class="hls-tag">${h.xingxiuFull}</span>
    </div>
  </div>`;

  // === 宜忌双侧对比 ===
  const yjHtml = `<div class="hl-yj">
    <div class="hl-yi-card"><div class="hl-yj-title">宜</div><div class="hl-yj-items">${yi || '<span class="hint">—</span>'}</div></div>
    <div class="hl-ji-card"><div class="hl-yj-title">忌</div><div class="hl-yj-items">${ji || '<span class="hint">—</span>'}</div></div>
  </div>`;

  // === 吉神徽章 ===
  const badgeHtml = `<div class="hl-badges">
    <span class="hl-badge">喜神 ${h.xishen}</span>
    <span class="hl-badge">财神 ${h.caishen}</span>
    <span class="hl-badge">彭祖忌 ${h.pengzu[0]} ｜ ${h.pengzu[1]}</span>
  </div>`;

  // === 时辰吉凶 ===
  const hourNames = ['子时','丑时','寅时','卯时','辰时','巳时','午时','未时','申时','酉时','戌时','亥时'];
  const hourStart = WU_SHUN_DUN[h.stem]; // 子时天干索引
  const hourCells = BRANCHES.map((br, i) => {
    const g = hourGrade(h.stem, h.branch, br);
    const stemIdx = (hourStart + i) % 10;
    return `<div class="hc-cell ${g.cls}"><span class="hc-time">${hourNames[i]}</span><span class="hc-g">${g.grade}</span></div>`;
  }).join('');
  const hourHtml = `<div class="hl-hours">
    <div class="hl-section-title">十二时辰吉凶</div>
    <div class="hc-grid hc-grid-12">${hourCells}</div>
  </div>`;

  // === 前后几天对比 ===
  const dayMs = 86400000;
  const today = new Date(y, m-1, d);
  const compareDays = [-3,-2,-1,0,1,2,3];
  const compItems = compareDays.map(offset => {
    const dt = new Date(today.getTime() + offset * dayMs);
    const yy = dt.getFullYear(), mm = dt.getMonth()+1, dd = dt.getDate();
    const hh = computeHuangli(yy, mm, dd);
    const isGoodDay = hh.jc.lu === '黄';
    const label = offset === 0 ? '今日' : `${mm}/${dd}`;
    return `<div class="cp-item${offset===0?' cp-today':''}">
      <div class="cp-date">${label}</div>
      <div class="cp-badge ${isGoodDay?'good':'bad'}">${isGoodDay?'吉':'凶'}</div>
      <div class="cp-shen">${hh.jc.shen}</div>
      <div class="cp-yj">宜${hh.jc.yi.length}忌${hh.jc.ji.length}</div>
    </div>`;
  }).join('');
  const compareHtml = `<div class="hl-compare">
    <div class="hl-section-title">前后几日黄历对比</div>
    <div class="cp-grid">${compItems}</div>
  </div>`;

  // === 详细行（保留原始数据） ===
  const detailRows = `<div class="hl-detail-rows">
    <div class="hl-row"><span class="hl-k">日干支</span><span class="hl-v">${h.dayGZ}（${wxText}）</span></div>
    <div class="hl-row"><span class="hl-k">年月干支</span><span class="hl-v">年 ${o.gzYear} ｜ 月 ${o.gzMonth}</span></div>
    <div class="hl-row"><span class="hl-k">值日星宿</span><span class="hl-v">${h.xingxiuFull}</span></div>
    <div class="hl-row"><span class="hl-k">星期</span><span class="hl-v">${o.ncWeek} ${h.astro||''} 生肖${o.Animal}</span></div>
    ${o.isTerm ? `<div class="hl-row"><span class="hl-k">节气</span><span class="hl-v">${o.Term}</span></div>` : ''}
  </div>`;

  document.getElementById('huangli-detail').innerHTML = `
    <div class="hl-result">
      ${summaryCard}
      ${yjHtml}
      ${badgeHtml}
      ${hourHtml}
      ${compareHtml}
      ${detailRows}
    </div>`;
}

/* ===================================================================
 * 万年历
 * =================================================================== */
let calSelDay = 1; // 当前选中日（万年历视图内）

function initCalendar(){
  const ySel = document.getElementById('cal-year');
  const mSel = document.getElementById('cal-month');
  const now = new Date();
  for (let y=1900; y<=2100; y++){
    const o = document.createElement('option'); o.value=y; o.textContent=y+'年'; ySel.appendChild(o);
  }
  for (let m=1; m<=12; m++){
    const o = document.createElement('option'); o.value=m; o.textContent=m+'月'; mSel.appendChild(o);
  }
  ySel.value = now.getFullYear();
  mSel.value = now.getMonth()+1;
  calSelDay = now.getDate();

  // 年/月/日选择器（复用八字排盘 .lunar-trigger / .lunar-popup / .lp-* 款式）
  const ymLabel = document.getElementById('cal-ym-label');
  const ymBtn = document.getElementById('cal-ym');
  const popup = document.getElementById('cal-popup');
  const yearList = document.getElementById('cal-year-list');
  const monthGrid = document.getElementById('cal-month-grid');
  function updateYMLabel(){ ymLabel.textContent = `${ySel.value}年${mSel.value}月`; }
  function markSel(){
    yearList.querySelectorAll('.lp-year-item').forEach(it=> it.classList.toggle('sel', +it.dataset.y === +ySel.value));
    monthGrid.querySelectorAll('.lp-month-item').forEach(it=> it.classList.toggle('sel', +it.dataset.m === +mSel.value));
  }
  for (let y=1900; y<=2100; y++){
    const b = document.createElement('button');
    b.type='button'; b.className='lp-year-item'; b.dataset.y=y; b.textContent=y+'年';
    b.onclick = ()=>{ ySel.value=y; updateYMLabel(); markSel(); };
    yearList.appendChild(b);
  }
  for (let m=1; m<=12; m++){
    const b = document.createElement('button');
    b.type='button'; b.className='lp-month-item'; b.dataset.m=m; b.textContent=m+'月';
    b.onclick = ()=>{ mSel.value=m; updateYMLabel(); markSel(); };
    monthGrid.appendChild(b);
  }
  markSel(); updateYMLabel();

  ymBtn.onclick = (e)=>{
    e.stopPropagation();
    const open = popup.hidden;
    popup.hidden = !open;
    ymBtn.setAttribute('aria-expanded', String(open));
    if (open){
      markSel();
      yearList.scrollTop = Math.max(0, (+ySel.value - 1900 - 3) * 30);
    }
  };
  document.addEventListener('click', (e)=>{
    if (!popup.hidden && !popup.contains(e.target) && e.target !== ymBtn){
      popup.hidden = true; ymBtn.setAttribute('aria-expanded','false');
    }
  });

  document.getElementById('cal-prev').onclick = ()=> stepMonth(-1);
  document.getElementById('cal-next').onclick = ()=> stepMonth(1);
  document.getElementById('cal-today').onclick = ()=>{
    const n = new Date();
    ySel.value = n.getFullYear(); mSel.value = n.getMonth()+1;
    updateYMLabel(); markSel(); renderCalendar();
  };
  renderCalendar();
}

function stepMonth(delta){
  const ySel = document.getElementById('cal-year');
  const mSel = document.getElementById('cal-month');
  let y = +ySel.value, m = +mSel.value + delta;
  if (m < 1){ m = 12; y--; } else if (m > 12){ m = 1; y++; }
  if (y < 1900) y = 1900; if (y > 2100) y = 2100;
  ySel.value = y; mSel.value = m;
  calSelDay = Math.min(calSelDay, new Date(y, m, 0).getDate());
  const lbl = document.getElementById('cal-ym-label');
  if (lbl) lbl.textContent = `${y}年${m}月`;
  renderCalendar();
}

// 日历格农历显示：每月初一显示「X月 初一」，其余只显示日（去掉每日重复的月份数）
function lunarCell(o){
  return o.IDayCn === '初一' ? o.IMonthCn : o.IDayCn;
}

function renderCalendar(){
  // 兜底：若农历库尚未就绪（部分预览器异步注入脚本），稍后重试，避免首屏万年历空白
  if (typeof calendar === 'undefined' || typeof calendar.solar2lunar !== 'function'){
    setTimeout(renderCalendar, 50); return;
  }
  const y = +document.getElementById('cal-year').value;
  const m = +document.getElementById('cal-month').value;
  const grid = document.getElementById('cal-grid');
  const wkCls = ['日','一','二','三','四','五','六'];
  let html = wkCls.map((w,i)=>`<div class="weekday ${i===0?'wd-sun':(i===6?'wd-sat':'')}">${w}</div>`).join('');
  const first = new Date(y, m-1, 1).getDay();
  const days = new Date(y, m, 0).getDate();
  const today = new Date();
  const isToday = (dd)=> today.getFullYear()===y && today.getMonth()+1===m && today.getDate()===dd;
  // 相邻月份日期，用于补齐网格首尾空格：无边框、淡色
  let py=y, pm=m-1; if (pm<1){ pm=12; py=y-1; }
  const prevDays = new Date(py, pm, 0).getDate();
  let ny=y, nm=m+1; if (nm>12){ nm=1; ny=y+1; }
  const adjLunar = (yy,mm,dd)=>{ const o=calendar.solar2lunar(yy,mm,dd);
    if (o.isTerm) return o.Term; if (o.lunarFestival) return o.lunarFestival;
    if (o.festival) return o.festival; return o.IDayCn==='初一'?o.IMonthCn:o.IDayCn; };
  for (let i=0;i<first;i++){ const d=prevDays-first+1+i;
    html += `<div class="cal-cell adj"><div class="g">${d}</div><div class="cell-info"><div class="l">${adjLunar(py,pm,d)}</div></div></div>`;
  }
  for (let dd=1; dd<=days; dd++){
    const h = computeHuangli(y, m, dd);
    const o = h.lunar;
    // 节气 / 节日：其名直接替代农历显示（不附农历）
    let lText = lunarCell(o);
    let lClass = 'l';
    let sub = '';
    if (o.isTerm) { lText = o.Term; lClass = 'l event term'; }
    else if (o.lunarFestival) { lText = o.lunarFestival; lClass = 'l event fest'; }
    else if (o.festival) { lText = o.festival; lClass = 'l event fest'; }
    const lu = h.jc.lu === '黄' ? 'huang' : 'hei';
    const isEvent = (o.isTerm || o.lunarFestival || o.festival) ? 'cell-event' : '';
    const gz = o.gzDay || '';
    const gCls = (gz[0] && GAN_WX[gz[0]]) ? 'wx-' + GAN_WX[gz[0]] : '';
    const zCls = (gz[1] && ZHI_WX[gz[1]]) ? 'wx-' + ZHI_WX[gz[1]] : '';
    const wd = (first + dd - 1) % 7;
    const weekend = (wd === 0 || wd === 6) ? 'weekend' : '';
    html += `<div class="cal-cell ${isToday(dd)?'today':''} ${lu} ${isEvent} ${weekend}" data-d="${dd}">
      <div class="g">${dd}</div>
      <div class="cell-info">
        <div class="${lClass}">${lText}</div>
        <div class="d"><span class="${gCls}">${gz[0]||''}</span><span class="${zCls}">${gz[1]||''}</span></div>
      </div>
    </div>`;
  }
  const trail = (7 - ((first + days) % 7)) % 7;
  for (let i=1;i<=trail;i++){
    html += `<div class="cal-cell adj"><div class="g">${i}</div><div class="cell-info"><div class="l">${adjLunar(ny,nm,i)}</div></div></div>`;
  }
  grid.innerHTML = html;
  grid.querySelectorAll('.cal-cell').forEach(cell=>{
    cell.onclick = ()=>{
      const dd = +cell.dataset.d; if (!dd) return;
      grid.querySelectorAll('.cal-cell').forEach(c=> c.classList.remove('selected'));
      cell.classList.add('selected');
      calSelDay = dd;
      renderHuangliDetail(y, m, dd);
    };
  });
  // 默认选中：优先用已选日（跨月时夹紧），否则当月选今天、其它月选 1 号
  const maxD = new Date(y, m, 0).getDate();
  let selDay = calSelDay;
  if (!selDay || selDay > maxD) selDay = (today.getFullYear()===y && today.getMonth()+1===m) ? today.getDate() : 1;
  calSelDay = selDay;
  const lbl = document.getElementById('cal-ym-label');
  if (lbl) lbl.textContent = `${y}年${m}月`;
  const selCell = grid.querySelector(`.cal-cell[data-d="${selDay}"]`);
  if (selCell){ selCell.classList.add('selected'); renderHuangliDetail(y, m, selDay); }
}

/* ===================================================================
 * 古籍收集
 * =================================================================== */
function bookVisibleList(){
  const q = booksQuery.trim();
  return BOOKS.filter(b=>{
    if (booksFilter !== 'all' && b.cat !== booksFilter) return false;
    if (q && !(b.name.includes(q) || b.meta.includes(q) || (b.school||'').includes(q))) return false;
    return true;
  });
}
function renderBooks(){
  // 随机一言
  const quoteEl = document.getElementById('books-quote');
  const todaySeed = new Date().toDateString();
  let seed = 0; for (let i = 0; i < todaySeed.length; i++) { seed = ((seed << 5) - seed) + todaySeed.charCodeAt(i); seed |= 0; }
  const idx = ((seed % BOOKS.length) + BOOKS.length) % BOOKS.length;
  const dailyBook = BOOKS[idx];
  if (quoteEl) {
    quoteEl.innerHTML = `<span class="bq-mark">「</span><span class="bq-text">${dailyBook.quote}</span><span class="bq-mark">」</span><span class="bq-src">——《${dailyBook.name}》</span>`;
  }
  const grid = document.getElementById('books-grid');
  const chips = document.getElementById('books-chips');
  const status = loadBookStatus();
  // 分类筛选 chips（全部 + 数据中实际存在的部类）
  const cats = [...new Set(BOOKS.map(b=>b.cat))];
  const chipData = [{key:'all', label:'全部'}].concat(cats.map(c=>({key:c, label:BOOK_CAT[c].label})));
  chips.innerHTML = chipData.map(c=>`<button class="books-chip${booksFilter===c.key?' active':''}" data-cat="${c.key}">${c.label}</button>`).join('');
  chips.querySelectorAll('.books-chip').forEach(btn=>{
    btn.onclick = ()=>{ booksFilter = btn.dataset.cat; renderBooks(); };
  });
  // 选中项若被筛掉则收起
  const list = bookVisibleList();
  if (booksSelected && !list.some(b=>b.name===booksSelected)) booksSelected = null;
  // 卡片网格
  grid.innerHTML = list.map(b=>{
    const cat = BOOK_CAT[b.cat];
    const st = status[b.name];
    const badge = st ? `<span class="book-badge" style="background:${BOOK_STATUS[st].color}">${BOOK_STATUS[st].label}</span>` : '';
    return `<div class="book-card" data-name="${b.name}" style="border-left:3px solid ${cat.color}">
      <div class="book-top"><span class="book-tag" style="color:${cat.color}">${cat.label}${b.school?' · '+b.school:''}</span>${badge}</div>
      <h3>${b.name}</h3>
      <div class="meta">${b.meta}</div>
      <div class="desc">${b.desc}</div>
      <span class="book-more">查看详情 ›</span>
    </div>`;
  }).join('') || '<p class="hint">没有匹配的古籍。</p>';
  grid.querySelectorAll('.book-card').forEach(card=>{
    card.onclick = ()=>{ booksSelected = card.dataset.name; renderBookDetail(); try { card.scrollIntoView({behavior:'smooth', block:'nearest'}); } catch(e){} };
  });
  renderBookDetail();
}
function renderBookDetail(){
  const el = document.getElementById('book-detail');
  if (!booksSelected){ el.hidden = true; el.innerHTML = ''; return; }
  const b = BOOKS.find(x=>x.name===booksSelected);
  if (!b){ el.hidden = true; el.innerHTML = ''; return; }
  const status = loadBookStatus();
  const st = status[b.name];
  const cat = BOOK_CAT[b.cat];
  const coreHtml = (b.core||[]).map(c=>`<span class="book-core">${c}</span>`).join('');
  const statusBtns = Object.keys(BOOK_STATUS).map(k=>{
    const on = st === k;
    const style = on ? `background:${BOOK_STATUS[k].color};border-color:${BOOK_STATUS[k].color};color:#fff` : '';
    return `<button class="book-status-btn${on?' active':''}" data-status="${k}" style="${style}">${BOOK_STATUS[k].label}</button>`;
  }).join('');
  // 原文选读
  const excerpts = b.excerpts || [];
  const excerptHtml = excerpts.length > 0 ? `<div class="bd-label">原文选读</div>
    ${excerpts.map(e => `
      <div class="bd-excerpt">
        <div class="bd-ex-title">${e.title}</div>
        <div class="bd-ex-source">${(e.source||'').replace(/\n/g,'<br>')}</div>
        ${e.translation ? `<details class="bd-ex-details"><summary>白话译文</summary><div class="bd-ex-trans">${e.translation.replace(/\n/g,'<br>')}</div></details>` : ''}
      </div>
    `).join('')}` : '';
  const urlHtml = b.url ? `<button class="bd-url-btn" data-url="${b.url}">📖 查看全本 ›</button>` : '';
  el.hidden = false;
  el.innerHTML = `
    <div class="bd-head">
      <div>
        <h3 class="bd-title">${b.name}</h3>
        <div class="bd-meta">${b.meta} ｜ ${cat.label}${b.school?' · '+b.school:''}</div>
      </div>
      <button class="bd-close" id="bd-close" aria-label="收起">×</button>
    </div>
    <p class="bd-desc">${b.desc}</p>
    <p class="bd-quote">「${b.quote}」</p>
    <div class="bd-label">核心思想</div>
    <div class="bd-core">${coreHtml}</div>
    ${excerptHtml}
    ${urlHtml}
    <div class="bd-label">收藏状态</div>
    <div class="bd-status">${statusBtns}<button class="book-status-btn clear${!st?' active':''}" data-status="">清除</button></div>
  `;
  el.querySelector('#bd-close').onclick = ()=>{ booksSelected = null; renderBookDetail(); };
  el.querySelectorAll('.book-status-btn').forEach(btn=>{
    btn.onclick = ()=>{
      const s = btn.dataset.status || null;
      const m = loadBookStatus();
      if (s) m[b.name] = s; else delete m[b.name];
      saveBookStatus(m);
      renderBooks(); // 重渲染网格（更新徽标）与详情
    };
  });
  // 查看全本按钮
  const urlBtn = el.querySelector('.bd-url-btn');
  if (urlBtn) {
    urlBtn.onclick = ()=>{
      const url = urlBtn.dataset.url;
      if (url) window.open(url, '_blank');
    };
  }
}

/* ===================================================================
 * 数理分析
 * =================================================================== */
/* ===================================================================
 * 梅花易数（数字起卦）— 与小程序引擎同源
 * 先天八卦数：乾1 兑2 离3 震4 巽5 坎6 艮7 坤8
 * =================================================================== */
const BAGUA_XT = {1:'乾',2:'兑',3:'离',4:'震',5:'巽',6:'坎',7:'艮',8:'坤'};
const XT_BAGUA = {'乾':1,'兑':2,'离':3,'震':4,'巽':5,'坎':6,'艮':7,'坤':8};
const BAGUA_WX = {'乾':'metal','兑':'metal','离':'fire','震':'wood','巽':'wood','坎':'water','艮':'earth','坤':'earth'};
const TRIGRAM_BITS = {'乾':[1,1,1],'兑':[0,1,1],'离':[1,0,1],'震':[0,0,1],'巽':[1,1,0],'坎':[0,1,0],'艮':[1,0,0],'坤':[0,0,0]};
const GUA_64 = {
  '11':'乾为天','12':'天泽履','13':'天火同人','14':'天雷无妄','15':'天风姤','16':'天水讼','17':'天山遁','18':'天地否',
  '21':'泽天夬','22':'兑为泽','23':'泽火革','24':'泽雷随','25':'泽风大过','26':'泽水困','27':'泽山咸','28':'泽地萃',
  '31':'火天大有','32':'火泽睽','33':'离为火','34':'火雷噬嗑','35':'火风鼎','36':'火水未济','37':'火山旅','38':'火地晋',
  '41':'雷天大壮','42':'雷泽归妹','43':'雷火丰','44':'震为雷','45':'雷风恒','46':'雷水解','47':'雷山小过','48':'雷地豫',
  '51':'风天小畜','52':'风泽中孚','53':'风火家人','54':'风雷益','55':'巽为风','56':'风水涣','57':'风山渐','58':'风地观',
  '61':'水天需','62':'水泽节','63':'水火既济','64':'水雷屯','65':'水风井','66':'坎为水','67':'水山蹇','68':'水地比',
  '71':'山天大畜','72':'山泽损','73':'山火贲','74':'山雷颐','75':'山风蛊','76':'山水蒙','77':'艮为山','78':'山地剥',
  '81':'地天泰','82':'地泽临','83':'地火明夷','84':'地雷复','85':'地风升','86':'地水师','87':'地山谦','88':'坤为地'
};
const GUA_DESC = {
  '11':'刚健中正，自强不息','12':'履虎尾，慎行免咎','13':'和同于人，协力共进','14':'不妄为，顺天合道','15':'遇合之初，防阴渐长','16':'争讼，慎防口舌官非','17':'退避以全，适时而隐','18':'闭塞不通，待机转泰',
  '21':'决而能和，刚断去小人','22':'喜悦和顺，口舌生财','23':'顺天应人，变革更新','24':'随时而动，从善得吉','25':'非常之事，独立不惧','26':'困穷守正，静待其通','27':'感应交欢，少男少女','28':'荟萃聚集，人才汇拢',
  '31':'富有日新，大而能谦','32':'乖离反常，求同存异','33':'光明附丽，柔顺得中','34':'咬合去梗，决断除碍','35':'鼎新取象，稳重养贤','36':'事未成，慎终如始','37':'行旅在外，依义安身','38':'进长光明，步步高升',
  '41':'阳刚壮盛，戒躁用壮','42':'归妹依礼，失正则凶','43':'丰大光明，盛极当忧','44':'震动奋发，恐惧修省','45':'恒久不已，持之以正','46':'险难消解，舒缓解脱','47':'小有过越，宜下不宜上','48':'欢悦顺动，备豫有乐',
  '51':'小有蓄积，待时而发','52':'诚信感格，心交信孚','53':'齐家有序，内睦外安','54':'损上益下，与时偕行','55':'谦顺而入，渐进得通','56':'涣散离析，散财聚神','57':'渐次而进，女归吉渐','58':'观察风化，省方设教',
  '61':'等待时机，饮食宴乐','62':'节制有度，适可而止','63':'事已成，防初吉终乱','64':'万物始生，艰难创基','65':'养而不穷，井渫不食','66':'重险陷难，维心亨通','67':'见险止行，反身修德','68':'亲比相辅，择善而从',
  '71':'厚积德载，止健笃实','72':'损下益上，惩忿窒欲','73':'文饰之美，质素为本','74':'颐养正道，慎言节食','75':'蛊坏整治，振民育德','76':'启蒙养正，匪我求童','77':'止而有节，动静以时','78':'剥落侵蚀，顺止避害',
  '81':'天地交泰，安稳通达','82':'临下亲民，阳气渐长','83':'明入地中，韬光养晦','84':'一阳来复，生机重启','85':'柔顺上升，积小成高','86':'兵众用师，忧劳得正','87':'谦尊而光，卑而不可踰','88':'厚德载物，柔顺承天'
};
function guaBits(upT, downT){ return TRIGRAM_BITS[downT].concat(TRIGRAM_BITS[upT]); }
function bitsToTrigrams(bits){
  const down = bits.slice(0,3), up = bits.slice(3,6);
  const toT = b => Object.keys(TRIGRAM_BITS).find(k=>{ const v=TRIGRAM_BITS[k]; return v[0]===b[0]&&v[1]===b[1]&&v[2]===b[2]; });
  return { up: toT(up), down: toT(down) };
}
function huaGuaBits(bits){ return [bits[1],bits[2],bits[3]].concat([bits[2],bits[3],bits[4]]); }
function bianGuaBits(bits, dong){ const b = bits.slice(); b[dong-1] = b[dong-1] ? 0 : 1; return b; }
function guaInfoFromBits(bits){
  const t = bitsToTrigrams(bits);
  const u = XT_BAGUA[t.up], d = XT_BAGUA[t.down];
  return { up:u, down:d, upT:t.up, downT:t.down, name: GUA_64[`${u}${d}`] || '', desc: GUA_DESC[`${u}${d}`] || '' };
}
function meihuaGua(digits){
  if (!digits || digits.length < 2) return null;
  const n = digits.length;
  const mid = Math.ceil(n/2);
  const upSum = digits.slice(0, mid).reduce((a,b)=>a+b,0);
  const downSum = digits.slice(mid).reduce((a,b)=>a+b,0);
  const up = ((upSum - 1) % 8) + 1;
  const down = ((downSum - 1) % 8) + 1;
  const total = digits.reduce((a,b)=>a+b,0);
  const dong = ((total - 1) % 6) + 1;
  const benBits = guaBits(BAGUA_XT[up], BAGUA_XT[down]);
  const ben = { up, down, upT: BAGUA_XT[up], downT: BAGUA_XT[down], name: GUA_64[`${up}${down}`], desc: GUA_DESC[`${up}${down}`] || '' };
  const hua = guaInfoFromBits(huaGuaBits(benBits));
  const bian = guaInfoFromBits(bianGuaBits(benBits, dong));
  const yongIsDown = dong <= 3;
  const tiT = yongIsDown ? ben.upT : ben.downT;
  const yongT = yongIsDown ? ben.downT : ben.upT;
  const tiWx = BAGUA_WX[tiT], yongWx = BAGUA_WX[yongT];
  let tiYong;
  if (tiWx === yongWx) tiYong = '体用比和（平）';
  else if (WX_SHENG[tiWx] === yongWx) tiYong = '用生体（吉）';
  else if (WX_SHENG[yongWx] === tiWx) tiYong = '体生用（小耗）';
  else if (WX_KE[tiWx] === yongWx) tiYong = '体克用（吉）';
  else tiYong = '用克体（凶）';
  return { dong, ben, hua, bian, tiT, yongT, tiWx, yongWx, tiWxName: WX_NAME[tiWx], yongWxName: WX_NAME[yongWx], tiYong, xtRef: '先天八卦数：乾1 兑2 离3 震4 巽5 坎6 艮7 坤8' };
}

function baziMathHtml(b){
  const pillars = [['年柱',b.year],['月柱',b.month],['日柱',b.day],['时柱',b.hour]];
  const rows = pillars.map(([r,gz])=>`
    <tr><td>${r}</td><td>${gz}</td><td>${GAN_NUM[gz[0]]}</td><td>${ZHI_NUM[gz[1]]}</td>
        <td>${wxTag(GAN_WX[gz[0]])}</td><td>${wxTag(ZHI_WX[gz[1]])}</td></tr>`).join('');
  const totalGan = pillars.reduce((s,[,gz])=>s+GAN_NUM[gz[0]],0);
  const totalZhi = pillars.reduce((s,[,gz])=>s+ZHI_NUM[gz[1]],0);
  const totalAll = totalGan + totalZhi;
  const shu = liuShu(totalAll);
  const shuCls = shu.jx==='吉'?'good':(shu.jx==='凶'?'bad':'mid');
  const nayinRows = pillars.map(([r,gz])=>{
    const ny = AD_NAYIN[gz] || '';
    return `<tr><td>${r}</td><td>${gz}</td><td>${ny}</td><td>${AD_NAYIN_GONG[r]}</td><td class="ny-desc">${AD_NAYIN_DESC[ny]||''}</td></tr>`;
  }).join('');
  const xi = (b.xiNames||[]).join('、') || '—';
  const ji = (b.jiNames||[]).join('、') || '—';
  const strength = b.strengthLabel ? `；日主强弱：<b>${b.strengthLabel}</b>${typeof b.score==='number'?'（'+b.score+'分）':''}` : '';
  return `
    <div class="bm-total ${shuCls}">
      <div class="bm-total-label">命局总理数</div>
      <div class="bm-total-num">${totalAll}<small>= 天干${totalGan} ＋ 地支${totalZhi}</small></div>
      <div class="bm-total-shu">八十一数理 <b>${shu.num}</b>（${shu.jx}）<span class="bm-shu-wx wx-${shu.wx}">${WX_NAME[shu.wx]}</span></div>
      <div class="bm-total-desc">${shu.desc}</div>
    </div>
    <p class="hint">日主 <b>${b.dayMaster}</b>（${WX_NAME[b.dayMasterWx]}）${strength}。</p>
    <table>
      <thead><tr><th>柱</th><th>干支</th><th>天干数</th><th>地支数</th><th>天干五行</th><th>地支五行</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="bm-nayin">
      <div class="bm-sub">四柱纳音</div>
      <table>
        <thead><tr><th>柱</th><th>干支</th><th>纳音</th><th>宫位</th><th>简释</th></tr></thead>
        <tbody>${nayinRows}</tbody>
      </table>
    </div>
    <p class="hint" style="margin-top:14px">五行分布：木${b.wx.wood} 火${b.wx.fire} 土${b.wx.earth} 金${b.wx.metal} 水${b.wx.water}。
      喜用神：<b class="good">${xi}</b>；忌神：<b class="bad">${ji}</b>。</p>`;
}
function renderBaziMath(){
  const html = window.lastBazi ? baziMathHtml(window.lastBazi)
    : '<p class="hint">请先在「八字排盘」中排盘。</p>';
  const out = document.getElementById('bazi-math-out');
  if (out) out.innerHTML = html;
  const inline = document.getElementById('bazi-math-inline');
  if (inline) inline.innerHTML = html;
}

function renderNameStrokes(){
  const s = document.getElementById('name-surname').value.trim();
  const g = document.getElementById('name-given').value.trim();
  syncStrokeOverride(s + g);
  if (s && g) {
    computeName();
  } else {
    // 只填了一个字段时清空结果
    document.getElementById('name-math-out').innerHTML = '';
  }
}
function syncStrokeOverride(chars){
  const wrap = document.getElementById('name-stroke-override');
  if (!wrap) return;
  const list = (chars || '').split('').filter(c => c);
  let html = '';
  list.forEach((c, i) => {
    const def = STROKE[c] ? STROKE[c] : '';
    html += `<label class="nsr-item">${c}<input type="number" min="1" max="60" data-i="${i}" value="${def}" placeholder="笔" /></label>`;
  });
  wrap.innerHTML = html;
  wrap.querySelectorAll('input').forEach(inp => { inp.addEventListener('input', computeName); });
}

/* ---------- 三才五格分析 ---------- */
function wxRelation(aWx, bWx){
  if (!aWx || !bWx) return { type:'—', grade:'', desc:'' };
  if (aWx === bWx) return { type:'比和', grade:'吉', desc:'五行相同，相互助益' };
  if (WX_SHENG[aWx] === bWx) return { type:'相生', grade:'吉', desc:'相生相助' };
  if (WX_SHENG[bWx] === aWx) return { type:'相生', grade:'半吉', desc:'反向相生' };
  return { type:'相克', grade:'凶', desc:'相克制约' };
}
function getWx(num){
  const L = liuShu(num);
  return L.wx;
}
function sancaiDetail(tian, ren, di, cells){
  const tianWx = getWx(tian);
  const renWx = getWx(ren);
  const diWx = getWx(di);
  const t2r = wxRelation(tianWx, renWx);
  const r2d = wxRelation(renWx, diWx);
  const scoreMap = { '吉':2, '半吉':1, '凶':0 };
  const sum = (scoreMap[t2r.grade]||0) + (scoreMap[r2d.grade]||0);
  let summary, suggestion;
  if (sum >= 3) {
    summary = '三才配置优良，五行流通有情，整体趋向通达。';
    suggestion = '此姓名配置相生相助，天地人三才和谐，可充分扬其所长。';
  } else if (sum === 2) {
    summary = '三才配置尚可，五行配合度较好，个别方面需注意搭配。';
    suggestion = '可考虑在姓名使用中注意补齐被克之五行。';
  } else {
    summary = '三才配置欠佳，五行有克无生，建议斟酌搭配。';
    suggestion = '建议调整姓名用字，使天格→人格→地格五行相生流通。';
  }
  const totalCell = cells ? cells.find(c=>c.name==='总格') : null;
  const jxScore = { '吉':85, '半吉':65, '凶':40 };
  let scores = cells ? cells.map(c => jxScore[c.jx] || 50) : [60];
  if (totalCell) {
    const ti = cells.findIndex(c => c.name==='总格');
    if (ti >= 0) scores[ti] = (scores[ti] || 50) * 1.2;
  }
  const overallScore = Math.round(scores.reduce((a,b)=>a+b,0) / scores.length);
  const goodCount = cells ? cells.filter(c=>c.jx==='吉').length : 0;
  const badCount = cells ? cells.filter(c=>c.jx==='凶').length : 0;
  return {
    tianWx: WX_NAME[tianWx]||'',
    renWx: WX_NAME[renWx]||'',
    diWx: WX_NAME[diWx]||'',
    t2r, r2d,
    summary, suggestion,
    overallScore,
    stable: goodCount >= 3 && badCount === 0
  };
}

function computeName(){
  const s = document.getElementById('name-surname').value.trim();
  const g = document.getElementById('name-given').value.trim();
  const compound = document.getElementById('name-compound').checked;
  const sOverride = readStrokeOverride();
  const chars = (s + g).split('');
  if (chars.length === 0){ document.getElementById('name-math-out').innerHTML=''; return; }
  // 从康熙字典自动取笔画（允许「笔画微调」覆盖）
  let strokes = chars.map(c => STROKE[c]);
  if (sOverride && sOverride.length === chars.length) strokes = strokes.map((v,i)=> sOverride[i] > 0 ? sOverride[i] : v);
  const unknown = chars.filter((c,i) => !strokes[i]);
  if (unknown.length > 0){
    document.getElementById('name-math-out').innerHTML = `<p class="hint">以下字不在笔画字典中：${unknown.join('、')}，请检查输入；或在下方「笔画微调」手动填写康熙笔画。</p>`;
    return;
  }
  const s1 = strokes[0];
  const s2 = chars.length>1 && s.length>1 ? strokes[1] : 0;
  const g1 = strokes[s.length];
  const g2 = chars.length > s.length+1 ? strokes[s.length+1] : 0;
  const isCompound = (s.length>=2) && compound;

  let tian, ren, di, zong, wai;
  if (isCompound){
    tian = s1 + s2; ren = s2 + g1;
    di = g2 ? g1+g2 : g1+1; zong = s1 + s2 + g1 + (g2||0); wai = s1 + (g2||1);
  } else {
    tian = s1 + 1; ren = s1 + g1;
    di = g2 ? g1+g2 : g1+1; zong = s1 + g1 + (g2||0); wai = g2 ? (g2+1) : 2;
  }

  const jxClass = j => j==='吉'?'good':(j==='凶'?'bad':'mid');
  const WX_SYMBOL = {wood:'木',fire:'火',earth:'土',metal:'金',water:'水'};
  const GE_YI = {
    '天格':'祖先根基·家风渊源，主先天格局与长辈缘分',
    '人格':'姓名核心，主一生主运、性格与事业中枢',
    '地格':'前运青年运，主少年至中年根基与家庭',
    '外格':'副运·社交人际，主外界助力与人际缘分',
    '总格':'后运一生总纲，主中晚年的综合成就'
  };
  const cells = [['天格',tian],['人格',ren],['地格',di],['外格',wai],['总格',zong]].map(([name,num])=>{
    const L = liuShu(num);
    return { name, num, wx:L.wx, wxName:WX_NAME[L.wx], jx:L.jx, jxClass:jxClass(L.jx), desc:L.desc, yi:GE_YI[name] };
  });

  const sancai = sancaiDetail(tian, ren, di, cells);

  // 五格卡片
  const cardsHtml = cells.map(c => `
    <div class="nc-card ${c.jxClass}">
      <div class="ncc-title">${c.name}</div>
      <div class="ncc-num">${c.num}</div>
      <div class="ncc-wx wx-${c.wx}">${c.wxName}</div>
      <div class="ncc-jx ${c.jxClass}">${c.jx}</div>
      <div class="ncc-desc">${c.desc}</div>
    </div>
  `).join('');
  // 五格释义
  const yiHtml = cells.map(c => `<span class="ge-yi"><b>${c.name}</b>：${c.yi}</span>`).join('');

  // 三才流（标注成功运 / 基础运）
  const arrowClass = g => g==='吉'?'good':(g==='凶'?'bad':'mid');
  const scHtml = `
    <div class="sc-node">天<span class="sc-wx">${sancai.tianWx}</span></div>
    <div class="sc-arrow ${arrowClass(sancai.t2r.grade)}">${sancai.t2r.type}</div>
    <div class="sc-label">成功运</div>
    <div class="sc-node">人<span class="sc-wx">${sancai.renWx}</span></div>
    <div class="sc-arrow ${arrowClass(sancai.r2d.grade)}">${sancai.r2d.type}</div>
    <div class="sc-label">基础运</div>
    <div class="sc-node">地<span class="sc-wx">${sancai.diWx}</span></div>
  `;

  document.getElementById('name-math-out').innerHTML = `
    <div class="nr-result">
      <div class="nr-header">
        <span class="nr-title">「${chars.map((c,i)=> c+'<small class=\"ns-stroke\">'+strokes[i]+'</small>').join(' ')}」${isCompound?'（复姓）':''}</span>
        <span class="nr-score ${sancai.overallScore>=70?'good':'mid'}">综合评分 <b>${sancai.overallScore}</b></span>
      </div>
      <div class="nr-cards">${cardsHtml}</div>
      <div class="nr-geyi">${yiHtml}</div>
      <div class="nr-sancai">
        <div class="ns-title">三才配置（天→人→地）</div>
        <div class="sc-flow">${scHtml}</div>
        <p class="sc-summary">${sancai.summary}</p>
        <p class="sc-suggest">💡 ${sancai.suggestion}</p>
      </div>
    </div>`;
}
function readStrokeOverride(){
  const wrap = document.getElementById('name-stroke-override');
  if (!wrap) return null;
  const inputs = wrap.querySelectorAll('input');
  if (!inputs.length) return null;
  const vals = Array.from(inputs).map(i => parseInt(i.value, 10));
  return vals.some(v => !isNaN(v) && v > 0) ? vals : null;
}

/* ===================================================================
 * 常见数字数理（身份证 / 车牌 / 手机 / 门牌）
 * 数字五行：1,2 木；3,4 火；5,6 土；7,8 金；9,0 水
 * =================================================================== */
const DIGIT_WX = {1:'wood',2:'wood',3:'fire',4:'fire',5:'earth',6:'earth',7:'metal',8:'metal',9:'water',0:'water'};
function analyzeNumber(raw){
  const digits = (raw||'').replace(/\D/g,'').split('').map(Number);
  if (!digits.length) return null;
  const total = digits.reduce((a,b)=>a+b,0);
  const totalL = liuShu(total);
  const head = digits[0], tail = digits[digits.length-1];
  const headL = liuShu(head), tailL = liuShu(tail);
  let midL = null, midSum = 0;
  if (digits.length >= 3){ midSum = digits.slice(1,-1).reduce((a,b)=>a+b,0); midL = liuShu(midSum); }
  const dist = {wood:0,fire:0,earth:0,metal:0,water:0};
  digits.forEach(d => dist[DIGIT_WX[d]]++);
  const maxWx = Math.max(1, ...Object.values(dist));
  const wxRows = ['wood','fire','earth','metal','water'].map(w=>{
    const pct = Math.max(6, Math.round(dist[w]/maxWx*100));
    return `<div class="wx-row"><span class="wx-name">${WX_NAME[w]}</span><div class="wx-track"><div class="wx-fill wx-${w}" style="width:${pct}%"></div></div><span class="wx-num">${dist[w]}</span></div>`;
  }).join('');
  const jxClass = j => j==='吉'?'good':(j==='凶'?'bad':'mid');
  const itemCell = (name, num, L) => ({ name, num, wx: L.wx, wxName: WX_NAME[L.wx], jx: L.jx, jxClass: jxClass(L.jx), desc: L.desc });
  const cellItems = [itemCell('总格', total, totalL)];
  if (midL) cellItems.push(itemCell('中宫', midSum, midL));
  cellItems.push(itemCell('尾数', tail, tailL));
  cellItems.push(itemCell('头数', head, headL));
  const digitChips = digits.map(d=>`<span class="lp-chip wx-${DIGIT_WX[d]}">${d}<i>${WX_NAME[DIGIT_WX[d]]}</i></span>`).join('');
  
  // 阴阳分析
  const yang = digits.filter(d => d % 2 === 1).length;
  const yin = digits.filter(d => d % 2 === 0).length;
  const yinYang = yin > yang ? '阴盛阳衰' : (yang > yin ? '阳盛阴衰' : '阴阳平衡');

  // 数字频率（0-9）
  const freq = Array(10).fill(0);
  digits.forEach(d => freq[d]++);
  const freqText = freq.map((n,i) => n > 0 ? `${i}出现${n}次` : '').filter(Boolean).join('，');
  const mostFreq = freq.reduce((a,n,i) => n > (a.n||0) ? {d:i,n} : a, {d:-1,n:0});

  // 五行评语
  const wxNames = {wood:'木',fire:'火',earth:'土',metal:'金',water:'水'};
  const wxDist = dist;
  const maxWxVal = Math.max(...Object.values(wxDist));
  const minWxVal = Math.min(...Object.values(wxDist));
  const strongWx = Object.keys(wxDist).filter(k => wxDist[k] === maxWxVal).map(k => wxNames[k]).join('、');
  const weakWx = Object.keys(wxDist).filter(k => wxDist[k] === minWxVal).map(k => wxNames[k]).join('、');
  let wxComment = '';
  if (maxWxVal === minWxVal) {
    wxComment = '五行均匀，各元素力量均衡。';
  } else {
    wxComment = `五行${strongWx}偏旺，${weakWx}偏弱。`;
    if (maxWxVal >= digits.length * 0.4) wxComment += ` ${strongWx}较集中，建议平衡搭配。`;
  }

  // 总评
  const totalIsGood = totalL.jx === '吉';
  const balanced = maxWxVal - minWxVal <= 1;
  let overall = '';
  if (totalIsGood && balanced) overall = '此号码数理吉顺，五行均衡，整体配置上佳。';
  else if (totalIsGood) overall = '此号码总格数理为吉，但五行分布略有偏颇，可作参考。';
  else if (balanced) overall = '此号码五行分布均匀，但总格数理欠佳，建议斟酌使用。';
  else overall = '此号码数理与五行均有优化空间。';

  // 改善建议
  const WX_DIGIT = {wood:'1、2',fire:'3、4',earth:'5、6',metal:'7、8',water:'9、0'};
  let suggestions = [];
  if (totalL.jx !== '吉'){
    const goodNums = LIUSHIYI.filter(r => r[2]==='吉').map(r => r[0]);
    suggestions.push(`总格${total}数理为${totalL.jx}，建议调整号码使数字总和改为吉数（如 ${goodNums.slice(0,5).join('、')} 等）。`);
  }
  if (maxWxVal !== minWxVal){
    const weakKeys = Object.keys(dist).filter(k => dist[k] === minWxVal);
    if (weakKeys.length > 0){
      const weak = weakKeys[0];
      suggestions.push(`五行${wxNames[weak]}偏弱（仅${dist[weak]}个），建议增加${wxNames[weak]}属性数字（${WX_DIGIT[weak]}）来平衡。`);
    }
  }
  if (yang !== yin && digits.length >= 3){
    if (yin > yang * 1.5) suggestions.push('阴数偏多，建议适当增加阳数（奇数1、3、5、7、9）调节阴阳平衡。');
    else if (yang > yin * 1.5) suggestions.push('阳数偏多，建议适当增加阴数（偶数2、4、6、8、0）调节阴阳平衡。');
  }
  const suggestion = suggestions.length > 0 ? suggestions.join('') : '此号码配置良好，无需特别调整。';

  const freqRows = freq.map((n,i) => n > 0 ? `<span class="fd-item">${i}<small>×${n}</small></span>` : '').filter(Boolean).join('');

  return {
    count: digits.length, digitChips, wxRows,
    cells: cellItems,
    yinYang: { yang, yin, text: yinYang },
    freq, freqText, mostFreq: mostFreq.d,
    freqRows,
    wxComment,
    overall,
    gua: meihuaGua(digits),
    suggestion
  };
}
function renderNumberMath(){
  const out = document.getElementById('number-math-out');
  if (!out) return;
  const valEl = document.getElementById('num-value');
  const raw = valEl ? valEl.value.trim() : '';
  let html = '';
  if (raw){
    const r = analyzeNumber(raw);
    if (r){
      const cards = r.cells.map(c => `
        <div class="nc-card ${c.jxClass}">
          <div class="ncc-title">${c.name}</div>
          <div class="ncc-num">${c.num}</div>
          <div class="ncc-wx wx-${c.wx}">${c.wxName}</div>
          <div class="ncc-jx ${c.jxClass}">${c.jx}</div>
          <div class="ncc-desc">${c.desc}</div>
        </div>
      `).join('');
      let guaHtml = '';
      if (r.gua){
        const g = r.gua;
        const gCard = (t, info) => `<div class="gua-card">
            <div class="gua-tag">${t}</div>
            <div class="gua-name">${info.name}</div>
            <div class="gua-trigram">上${info.upT}下${info.downT}</div>
            <div class="gua-desc">${info.desc}</div>
          </div>`;
        guaHtml = `<div class="num-section num-gua">
            <span class="ns-label">梅花易数起卦</span>
            <div class="gua-flow">
              ${gCard('本卦', g.ben)}
              ${gCard('互卦', g.hua)}
              ${gCard('变卦', g.bian)}
            </div>
            <div class="gua-meta">动爻第 <b>${g.dong}</b> 爻（初爻起）｜ 体卦 <b class="wx-${g.tiWx}">${g.tiT}</b>（${g.tiWxName}）· 用卦 <b class="wx-${g.yongWx}">${g.yongT}</b>（${g.yongWxName}）｜ <b>${g.tiYong}</b></div>
            <div class="gua-ref">${g.xtRef}</div>
          </div>`;
      }
      html = `<div class="num-result">
        <div class="nr-cards">${cards}</div>
        ${guaHtml}
        <div class="num-section"><span class="ns-label">阴阳</span> 阳 ${r.yinYang.yang} ｜ 阴 ${r.yinYang.yin} ｜ ${r.yinYang.text}</div>
        <div class="num-section"><span class="ns-label">数字频率</span> ${r.freqRows}</div>
        <div class="num-section"><span class="ns-label">五行</span> ${r.wxComment}</div>
        <div class="num-digits-label">数字五行分布：<small>共 ${r.count} 位</small></div>
        <div class="num-chips">${r.digitChips}</div>
        <div class="num-wx-chart wx-chart">${r.wxRows}</div>
        <div class="num-overall">${r.overall}</div>
        ${r.suggestion ? `<div class="num-suggestion">💡 改善建议：${r.suggestion}</div>` : ''}
        <p class="num-foot">注：「中宫」为去掉首尾后的中间各位数字之和，非传统姓名学五格术语，仅供参看。</p>
      </div>`;
    }
  }
  out.innerHTML = html || '<p class="hint">输入号码后自动分析（身份证 / 手机 / 车牌 / 门牌均可）。</p>';
}
function renderLiushiYi(){
  const out = document.getElementById('liushi-out');
  if (!out || out.dataset.built) return;
  const rows = LIUSHIYI.map(r=>{
    const cls = r[2]==='吉'?'good':(r[2]==='凶'?'bad':'mid');
    return `<tr><td>${r[0]}</td><td class="wx-${r[1]}">${WX_NAME[r[1]]}</td><td class="${cls}">${r[2]}</td><td>${r[3]}</td></tr>`;
  }).join('');
  out.innerHTML = `<div class="ls-table-wrap"><table class="ls-table">
      <thead><tr><th>数</th><th>五行</th><th>吉凶</th><th>含义</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <p class="hint" style="margin-top:10px">八十一数理参考熊崎氏姓名学（日本）主流定吉凶；个别数在不同流派有「半吉 / 凶」之别，仅作传统文化研究参考。</p>`;
  out.dataset.built = '1';
}

/* ===================================================================
 * 罗盘（二十四山 + 八卦内环）
 * =================================================================== */
const LUOPAN_24 = [
  ['子','坎','water','正北'],['癸','坎','water','北偏西'],['丑','艮','earth','东北偏北'],['艮','艮','earth','东北'],
  ['寅','艮','wood','东北偏东'],['甲','震','wood','东偏北'],['卯','震','wood','正东'],['乙','震','wood','东偏南'],
  ['辰','巽','earth','东南偏东'],['巽','巽','wood','东南'],['巳','巽','fire','东南偏南'],['丙','离','fire','南偏东'],
  ['午','离','fire','正南'],['丁','离','fire','南偏西'],['未','坤','earth','西南偏南'],['坤','坤','earth','西南'],
  ['申','坤','metal','西南偏西'],['庚','兑','metal','西偏南'],['酉','兑','metal','正西'],['辛','兑','metal','西偏北'],
  ['戌','乾','earth','西北偏西'],['乾','乾','metal','西北'],['亥','乾','water','西北偏北'],['壬','坎','water','北偏东']
];
const BAGUA_INFO = {
  '坎':{wx:'water',dir:'北',desc:'坎为水：主智慧、险陷，方位正北，五行属水。'},
  '艮':{wx:'earth',dir:'东北',desc:'艮为山：主静止、安稳，方位东北，五行属土。'},
  '震':{wx:'wood',dir:'东',desc:'震为雷：主动、奋发，方位正东，五行属木。'},
  '巽':{wx:'wood',dir:'东南',desc:'巽为风：主谦逊、顺入，方位东南，五行属木。'},
  '离':{wx:'fire',dir:'南',desc:'离为火：主光明、华丽，方位正南，五行属火。'},
  '坤':{wx:'earth',dir:'西南',desc:'坤为地：主柔顺、承载，方位西南，五行属土。'},
  '兑':{wx:'metal',dir:'西',desc:'兑为泽：主喜悦、口舌，方位正西，五行属金。'},
  '乾':{wx:'metal',dir:'西北',desc:'乾为天：主刚健、强健，方位西北，五行属金。'}
};
// 罗盘上以「红底白字」突出的十二山/卦；其余天干地支统一为单一颜色
const LUOPAN_RED = new Set(['甲','乙','辰','午','坤','申','戌','乾','壬','子','癸','寅']);
function _lpPt(cx,cy,r,deg){ const a=(deg-90)*Math.PI/180; return [cx+r*Math.cos(a), cy+r*Math.sin(a)]; }
function _lpAnnular(cx,cy,r1,r2,a0,a1){
  const [x1,y1]=_lpPt(cx,cy,r2,a0),[x2,y2]=_lpPt(cx,cy,r2,a1);
  const [x3,y3]=_lpPt(cx,cy,r1,a1),[x4,y4]=_lpPt(cx,cy,r1,a0);
  const large=(a1-a0)>180?1:0;
  return `M${x1} ${y1} A${r2} ${r2} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${r1} ${r1} 0 ${large} 0 ${x4} ${y4} Z`;
}
function buildLuopanSVG(){
  // 传统罗盘：三盘三针（天盘缝针 +7.5° / 地盘正针 0° / 人盘中针 −7.5°）+ 八卦内环 + 周天刻度
  const cx=220, cy=220;
  const WX = {
    wood:{d:'#3f7d4f', l:'#cfe6d6', t:'#fff'},
    fire:{d:'#c0392b', l:'#f3cdc7', t:'#fff'},
    earth:{d:'#b8893b', l:'#ecd9b0', t:'#fff'},
    metal:{d:'#8a8f98', l:'#e2e4e9', t:'#fff'},
    water:{d:'#2f6f9f', l:'#c6dcef', t:'#fff'}
  };
  const plates = [
    { key:'earth',  name:'地盘正针', off: 0,    R_out:135, R_in:109, fs:13, light:false },
    { key:'human',  name:'人盘中针', off:-7.5, R_out:169, R_in:139, fs:13, light:true },
    { key:'heaven', name:'天盘缝针', off: 7.5, R_out:200, R_in:173, fs:13, light:true }
  ];
  // 向心文字：以 (x,y) 为锚点，整字旋转 deg 度，字顶统一朝向天池中心
  function radialText(x,y,deg,ch,fs,w,fill){
    return `<text x="0" y="0" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})" font-size="${fs}" font-weight="${w}" fill="${fill}" text-anchor="middle" dominant-baseline="central" class="lp-text" pointer-events="none">${ch}</text>`;
  }
  let s = `<svg viewBox="0 0 440 440" class="luopan-svg" id="luopan-svg" role="img" aria-label="风水罗盘">`;
  s += `<circle cx="${cx}" cy="${cy}" r="214" class="lp-rim"/>`;
  // 周天 360° 刻度：每 5° 一细线，每 10° 一中线，每 30° 一粗线；度数每 5° 标注（整十加粗加深）
  let ticks = '', deg = '';
  for (let d=0; d<360; d+=5){
    const heavy = (Math.round(d) % 30 === 0);
    const med = !heavy && (Math.round(d) % 10 === 0);
    const rin = heavy ? 200 : (med ? 203 : 207);
    const p1 = _lpPt(cx,cy,214,d), p2 = _lpPt(cx,cy, rin, d);
    ticks += `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" class="lp-tick${heavy?' heavy':med?' med':''}"/>`;
    if (Math.round(d) % 10 !== 0){
      const p = _lpPt(cx,cy,210,d);
      deg += radialText(p[0], p[1], d+180, d, 7, 400, '#8a6d3b');
    }
  }
  s += ticks + deg;
  // 金色分隔圈
  [201,170,136,106,74].forEach(r=>{ s += `<circle cx="${cx}" cy="${cy}" r="${r}" class="lp-ring"/>`; });
  // 三盘
  plates.forEach(pg=>{
    LUOPAN_24.forEach((m,i)=>{
      const a0 = i*15 + pg.off - 7.5, a1 = i*15 + pg.off + 7.5;
      const isRed = (pg.key === 'earth') && LUOPAN_RED.has(m[0]);
      const fill = isRed ? '#c0392b' : '#e7d9bc';
      const txt  = isRed ? '#ffffff' : '#4a3b2a';
      const ang = i*15 + pg.off;
      const p = _lpPt(cx,cy,(pg.R_out+pg.R_in)/2, ang);
      s += `<path d="${_lpAnnular(cx,cy,pg.R_out,pg.R_in,a0,a1)}" fill="${fill}" stroke="#fff" stroke-width="1" class="lp-sector" data-plate="${pg.key}" data-idx="${i}" opacity="0.97"/>`;
      s += radialText(p[0], p[1], ang+180, m[0], pg.fs, isRed?800:700, txt);
    });
  });
  // 八卦内环（后天八卦：坎北·艮东北·震东·巽东南·离南·坤西南·兑西·乾西北）
  Object.keys(BAGUA_INFO).forEach((g,i)=>{
    const a0=i*45, a1=i*45+45;
    const fill = '#e7d9bc';
    const txt  = '#4a3b2a';
    const ang = a0+22.5;
    const p = _lpPt(cx,cy,90, ang);
    s += `<path d="${_lpAnnular(cx,cy,105,75,a0,a1)}" fill="${fill}" stroke="#fff" stroke-width="1" class="lp-gua" data-gua="${g}" opacity="0.97"/>`;
    s += radialText(p[0], p[1], ang+180, g, 13, 700, txt);
  });
  s += `</svg>`;
  return s;
}
function selectLuopan(i){
  const m=LUOPAN_24[i], info=document.getElementById('luopan-info');
  if (!info) return;
  const g=BAGUA_INFO[m[1]];
  info.innerHTML=`<div class="lp-info-head"><span class="lp-shan wx-${m[2]}">${m[0]}</span> 山 · 五行 <b>${WX_NAME[m[2]]}</b> · 方位 <b>${m[3]}</b></div>
    <div class="lp-info-bagua">八卦：<b>${m[1]}</b>（${g.dir}）｜ ${g.desc}</div>
    <div class="lp-info-plate">三盘：地盘正针立向（坐山朝向以此为准）· 人盘中针消砂 · 天盘缝针纳水，彼此错开 7.5°。</div>`;
}
function selectGua(g){
  const info=document.getElementById('luopan-info');
  if (!info) return;
  const gi=BAGUA_INFO[g];
  const shan=LUOPAN_24.filter(m=>m[1]===g).map(m=>m[0]).join('、');
  info.innerHTML=`<div class="lp-info-head"><span class="lp-shan wx-${gi.wx}">${g}</span> 卦 · 方位 <b>${gi.dir}</b> · 五行 <b>${WX_NAME[gi.wx]}</b></div>
    <div class="lp-info-bagua">${gi.desc}</div>
    <div class="lp-info-shan">所辖三山：<b>${shan}</b></div>`;
}
function fetchLuopanLocation(){
  const locEl = document.getElementById('luopan-loc');
  if (!locEl) return;
  if (!navigator.geolocation){ locEl.textContent = '经纬度：环境不支持'; return; }
  locEl.textContent = '经纬度：定位中…';
  let settled = false;
  const t = setTimeout(function(){
    if (!settled){ settled = true; if (locEl.textContent === '经纬度：定位中…') locEl.textContent = '经纬度：定位超时（请检查定位权限 / 需 HTTPS 或 localhost）'; }
  }, 8000);
  navigator.geolocation.getCurrentPosition(function(pos){
    if (settled) return; settled = true; clearTimeout(t);
    locEl.textContent = '纬度 ' + pos.coords.latitude.toFixed(3) + '°　经度 ' + pos.coords.longitude.toFixed(3) + '°';
  }, function(err){
    if (settled) return; settled = true; clearTimeout(t);
    const why = (err && err.code === 1) ? '未授权定位' : '定位不可用';
    locEl.textContent = '经纬度：获取失败（' + why + '）';
  }, { enableHighAccuracy:true, timeout:8000 });
}
function renderLuopan(){
  const box=document.getElementById('luopan-out');
  if (!box || box.dataset.built) return;
  box.innerHTML=buildLuopanSVG();
  box.dataset.built='1';
  box.querySelectorAll('.lp-sector').forEach(p=>{ p.style.cursor='pointer'; p.addEventListener('click',()=>selectLuopan(+p.dataset.idx)); });
  box.querySelectorAll('.lp-gua').forEach(p=>{ p.style.cursor='pointer'; p.addEventListener('click',()=>selectGua(p.dataset.gua)); });
  selectLuopan(0);
}

let _lpAngle = null, _lpLast = null, _lpHandler = null;
function startLuopanCompass(){
  const btn = document.getElementById('luopan-compass-btn');
  const needleEl = document.querySelector('.lp-tianchi svg');
  const out = document.getElementById('luopan-out');
  const headingEl = document.getElementById('luopan-heading');
  const readout = document.getElementById('luopan-readout');
  const locEl = document.getElementById('luopan-loc');
  if (_lpHandler){
    window.removeEventListener('deviceorientationabsolute', _lpHandler);
    window.removeEventListener('deviceorientation', _lpHandler);
    _lpHandler = null; _lpLast = null;
    if (btn) btn.textContent = '重测坐山朝向';
    return;
  }
  const needHttps = location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1';
  const onOrient = (e)=>{
    let h = null;
    if (e.webkitCompassHeading != null) h = e.webkitCompassHeading;
    else if (e.alpha != null) h = (360 - e.alpha) % 360;
    if (h == null) return;
    h = (h % 360 + 360) % 360;
    if (_lpLast == null) _lpLast = h;
    let diff = h - _lpLast;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    _lpAngle = (_lpAngle == null ? -h : _lpAngle + diff);
    _lpLast = h;
    if (needleEl) needleEl.style.transform = 'rotate(' + _lpAngle + 'deg)';
    if (out) out.style.transform = 'rotate(' + _lpAngle + 'deg)';   // 盘面随磁针同步旋转，使「子午」始终对准磁针
    if (headingEl) headingEl.textContent = '朝向：' + Math.round(h) + '°';
    const idx = Math.round(h/15) % 24;
    const facing = LUOPAN_24[idx], sitting = LUOPAN_24[(idx+12)%24];
    if (readout) readout.innerHTML = '<div class="lp-readout-main">坐 <b class="wx-'+sitting[2]+'">'+sitting[0]+'</b> 向 <b class="wx-'+facing[2]+'">'+facing[0]+'</b></div>'
      + '<div class="lp-readout-sub">'+facing[3]+'（'+WX_NAME[facing[2]]+'）｜ 坐 '+sitting[3]+'（'+WX_NAME[sitting[2]]+'）</div>';
  };
  const begin = ()=>{
    _lpHandler = onOrient;
    if (window.DeviceOrientationEvent && 'ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    if (btn) btn.textContent = '锁定坐山朝向';
    fetchLuopanLocation();
  };
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'){
    DeviceOrientationEvent.requestPermission().then(function(state){
      if (state === 'granted') begin();
      else alert('未授权设备方向权限，无法启动指南针。');
    }).catch(function(){ alert('无法获取设备方向权限（可能需 HTTPS 环境）。'); });
  } else if (needHttps){
    alert('指南针需要 HTTPS 或本机（localhost）环境才能读取设备方向。当前为 HTTP，无法启动；你可点击罗盘上的二十四山手动查看。');
  } else {
    begin();
  }
}

/* ===================================================================
 * 标签切换 & 初始化
 * =================================================================== */
const TAB_TITLES = { bazi:'八字排盘', calendar:'黄历', books:'古籍收集', math:'数理分析', name:'起名', luopan:'罗盘' };
function initTabs(){
  document.querySelectorAll('#tabs .tab').forEach(t=>{
    t.onclick = ()=>{
      document.querySelectorAll('#tabs .tab').forEach(x=>x.classList.remove('active'));
      document.querySelectorAll('main .panel').forEach(x=>x.classList.remove('active'));
      t.classList.add('active');
      const tab = t.dataset.tab;
      document.getElementById(tab).classList.add('active');
      const tt = document.getElementById('top-page-title');
      if (tt && TAB_TITLES[tab]) tt.textContent = TAB_TITLES[tab];
      if (tab === 'calendar') renderCalendar(); // 进入黄历时默认显示当天日期与黄历
      if (tab === 'name') { renderNameStrokes(); computeName(); }
      if (tab === 'luopan') { renderLuopan(); setTimeout(startLuopanCompass, 300); }
    };
  });
  document.querySelectorAll('#math-subtabs .subtab').forEach(t=>{
    t.onclick = ()=>{
      document.querySelectorAll('#math-subtabs .subtab').forEach(x=>x.classList.remove('active'));
      document.querySelectorAll('#math .subpanel').forEach(x=>x.classList.remove('active'));
      t.classList.add('active');
      const sub = t.dataset.sub;
      document.getElementById(sub).classList.add('active');
      if (sub === 'number-math') renderNumberMath();
      if (sub === 'liushi') renderLiushiYi();
    };
  });
}

let _appStarted = false;
function initApp(){
  if (_appStarted) return;
  // 预览器等环境会异步加载 calendar.js，需等其就绪再初始化，否则首屏渲染会因
  // calendar 未定义而抛错，导致万年历/八字空白（手动点击后 calendar 已加载才正常）。
  if (typeof calendar === 'undefined' || !(calendar && typeof calendar.solar2lunar === 'function')) {
    setTimeout(initApp, 30); return;
  }
  _appStarted = true;
  initTabs();
  document.getElementById('bazi-btn').onclick = renderBazi;
  initReverseGrid();
  const _revYe = document.getElementById('rev-ye');
  if (_revYe && (_revYe.value === '2100' || !_revYe.value)) _revYe.value = new Date().getFullYear();
  const rt = document.getElementById('reverse-toggle');
  if (rt) rt.onclick = ()=>{
    const box = document.getElementById('reverse-box');
    box.hidden = !box.hidden;
    rt.setAttribute('aria-expanded', String(!box.hidden));
  };
  initBaziForm();
  initCalendar();
  renderBooks();
  const bs = document.getElementById('books-search');
  if (bs) bs.addEventListener('input', ()=>{ booksQuery = bs.value; renderBooks(); });
  document.getElementById('name-surname').addEventListener('input', renderNameStrokes);
  document.getElementById('name-given').addEventListener('input', renderNameStrokes);
  document.getElementById('name-compound').addEventListener('change', computeName);
  document.getElementById('num-value').addEventListener('input', renderNumberMath);
  const lpBtn = document.getElementById('luopan-compass-btn');
  if (lpBtn) lpBtn.onclick = startLuopanCompass;
  renderBazi();           // 默认排一卦
  renderBaziMath();
  renderNameStrokes();
}

// ============ App 壳 / 远程加载专属逻辑 ============
// 两种远程模式：
// ① Capacitor 云壳：URL 带 ?shell=1.0.0 参数
// ② 公共 CDN 加载（jsDelivr）：内容实时来自 claw-web 仓库，刷新即更新
function setupAppShell(){
  var sp = new URLSearchParams(location.search);
  var shellV = sp.get('shell');
  var isCdn = location.hostname.indexOf('jsdelivr') >= 0;
  var isRemote = !!shellV || isCdn;
  if (!isRemote) return;                       // 普通浏览器本地打开不触发
  document.body.classList.add('app-shell');
  var footer = document.querySelector('.site-footer span');
  if (footer) footer.textContent = 'App 模式 · 内容实时同步云端，老师更新后刷新即生效';
  var brand = document.querySelector('.brand');
  if (brand && !document.getElementById('app-badge')) {
    var b = document.createElement('span');
    b.id = 'app-badge'; b.className = 'app-badge';
    b.textContent = isCdn ? 'App · 实时同步' : 'App · 实时云端';
    brand.appendChild(b);
  }
  fetch('version.json', { cache: 'no-store' })
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(d){
      if (!d || !d.appVersion) return;
      // 云壳比 shell 版本号；CDN 模式用 localStorage 记录已见版本，仅在 APK 壳升级时提示
      var cur = shellV || (localStorage.getItem('claw_seen_appver') || '0.0.0');
      if (cmpVer(d.appVersion, cur) > 0) showUpdateBanner(d);
      localStorage.setItem('claw_seen_appver', d.appVersion);
    })
    .catch(function(){});
}
function cmpVer(a, b){
  var pa = String(a).split('.').map(Number);
  var pb = String(b).split('.').map(Number);
  var n = Math.max(pa.length, pb.length);
  for (var i=0;i<n;i++){
    var x = pa[i]||0, y = pb[i]||0;
    if (x>y) return 1; if (x<y) return -1;
  }
  return 0;
}
function showUpdateBanner(d){
  if (document.getElementById('app-update-banner')) return;
  var bar = document.createElement('div');
  bar.id = 'app-update-banner'; bar.className = 'app-update-banner';
  bar.appendChild(document.createTextNode('发现新版本 v' + d.appVersion));
  if (d.note) bar.appendChild(document.createTextNode('：' + d.note));
  var btn = document.createElement('a');
  btn.className = 'aub-btn'; btn.textContent = '更新';
  btn.href = d.apkUrl || '#'; btn.target = '_blank'; btn.rel = 'noopener';
  var close = document.createElement('span');
  close.className = 'aub-close'; close.textContent = '×'; close.title = '关闭';
  close.onclick = function(){ bar.remove(); };
  bar.appendChild(btn); bar.appendChild(close);
  document.body.appendChild(bar);
}

// 兼容「DOMContentLoaded 已提前触发」的环境（部分预览器异步注入脚本）
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
  document.addEventListener('DOMContentLoaded', setupAppShell);
} else {
  initApp();
  setupAppShell();
}
