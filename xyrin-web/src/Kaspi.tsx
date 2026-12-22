import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Clock3, RotateCcw, Trophy, Search, FileText, Award } from "lucide-react";
import "./kaspi.css";

type Subject = "İngilis dili" | "Azərbaycan dili" | "Riyaziyyat";
type Q = { subject: Subject; prompt: string; options: string[]; answer: number; explanation: string; essay?: boolean };
const rows: Record<Subject, Array<[string,string,string,string,string,number,string]>> = {
"İngilis dili": [
["Choose the correct form: She ___ to school every day.","go","goes","going","gone",1,"He/she/it ilə Present Simple-də feil -s/-es qəbul edir."],
["I ___ TV when you called.","watch","watched","was watching","am watching",2,"Keçmişdə davam edən hərəkət Past Continuous ilə verilir."],
["If it rains, we ___ at home.","stay","stayed","will stay","would stay",2,"First Conditional: If + Present Simple, will + infinitive."],
["This book is ___ than that one.","interesting","more interesting","most interesting","the more interesting",1,"Uzun sifətlərdə müqayisə more ilə düzəlir."],
["There isn't ___ milk in the fridge.","some","many","any","few",2,"İnkar cümlələrində sayılmayan isimlə any işlənir."],
["The letter ___ yesterday.","sent","was sent","is sending","has send",1,"Məchul növdə Past Simple: was/were + V3."],
["He has lived here ___ 2020.","for","since","during","from",1,"Başlanğıc zaman nöqtəsi ilə since işlənir."],
["You ___ wear a seat belt. It's the law.","might","must","could","would",1,"Qanuni zərurət must ilə bildirilir."],
["The opposite of 'generous' is ___.","kind","selfish","polite","brave",1,"Generous — səxavətli; əksi selfish — eqoist."],
["She is good ___ solving problems.","at","in","on","for",0,"Good at + isim/gerund."],
["I have ___ finished my homework.","yet","ever","already","still",2,"Təsdiq cümləsində artıq mənasında already işlənir."],
["Neither Ali nor his friends ___ ready.","is","was","are","has",2,"Neither...nor quruluşunda feil yaxın mübtədaya uyğunlaşır."],
["The man ___ lives next door is a doctor.","which","whose","who","where",2,"İnsanlara aid təyin budaq cümləsində who işlənir."],
["We have been waiting ___ two hours.","since","for","from","by",1,"Müddət bildirəndə for işlənir."],
["Would you mind ___ the window?","open","to open","opening","opened",2,"Mind feilindən sonra gerund işlənir."],
["She speaks English ___.","fluent","fluently","more fluent","fluency",1,"Feili təsvir edən zərf: fluently."],
["I wish I ___ more free time.","have","had","will have","am having",1,"İndiki arzu üçün wish + Past Simple."],
["The train arrived ___ time.","at","in","on","by",2,"On time — vaxtında."],
["There are ___ students in the classroom today.","less","much","fewer","little",2,"Sayılabilən isimlərlə fewer işlənir."],
["He asked me where I ___.","live","lived","am living","will live",1,"Reported speech-də zaman adətən bir pillə geri çəkilir."],
["By next June, they ___ the project.","finish","finished","will have finished","are finishing",2,"Gələcəkdə müəyyən vaxta qədər bitmiş iş: Future Perfect."],
["Choose the correct article: ___ sun is a star.","A","An","The","—",2,"Unikal obyektlərdən əvvəl the işlənir."],
["I prefer tea ___ coffee.","than","from","to","over than",2,"Prefer A to B quruluşu işlənir."],
["The children enjoyed ___ in the park.","play","to play","playing","played",2,"Enjoy feilindən sonra gerund gəlir."],
["Unless you hurry, you ___ the bus.","miss","missed","will miss","would miss",2,"Unless = if not; First Conditional."],
["Write an essay in English about a topic of your choice.","","","","",-1,"Esse sualı boş saxlanılıb və avtomatik qiymətləndirilmir."]
],
"Azərbaycan dili": [
["Hansı söz düzəltmə sözdür?","kitab","daşlıq","su","ev",1,"Daş + -lıq şəkilçisi ilə düzəlib."],
["Hansı cümlədə isim ümumi isimdir?","Bakı gözəldir.","Araz axır.","Şagird kitab oxuyur.","Xəzər dənizi böyükdür.",2,"Şagird ümumi isimdir."],
["'Gözəl' sözü hansı nitq hissəsidir?","isim","sifət","say","əvəzlik",1,"Gözəl əlamət bildirir, sifətdir."],
["Hansı söz zərfdir?","sürətlə","sürətli","sürət","sürətçi",0,"Sürətlə hərəkətin tərzini bildirir."],
["'Mən məktəbə gedirəm' cümləsində xəbər hansıdır?","mən","məktəbə","gedirəm","məktəb",2,"Cümlənin xəbəri gedirəm feilidir."],
["Hansı söz cəmdədir?","qələm","dəftər","uşaqlar","məktəb",2,"-lar cəm şəkilçisidir."],
["Hansı söz düzəltmə sifətdir?","ağ","duzlu","yaşıl","böyük",1,"Duz + -lu şəkilçisi ilə düzəlib."],
["'Bu' sözü hansı nitq hissəsi kimi işlənib: Bu kitab maraqlıdır.","say","işarə əvəzliyi","bağlayıcı","ədat",1,"Bu isimləşmədən ismi təyin edir, işarə əvəzliyidir."],
["Hansı sözün kökü feil deyil?","yazıçı","gəliş","baxış","daşlı",3,"Daşlı sözünün kökü isimdir."],
["Hansı cümlə sadə cümlədir?","Gün çıxdı və hava isindi.","Mən bilirəm ki, o gələcək.","Uşaqlar həyətdə oynayır.","Yağış yağdı, yollar islandı.",2,"Bir qrammatik əsaslı cümlədir."],
["Hansı söz antonim cütü yaradır: 'cəsur' — ?","igid","qorxaq","qoçaq","mərd",1,"Cəsur sözünün antonimi qorxaqdır."],
["Hansı söz omonim ola bilər?","yaz","dəftər","qırmızı","sakit",0,"Yaz fəsil və yazmaq əmri mənalarında işlənə bilər."],
["'Kitabın üz qabığı' birləşməsində əsas tərəf hansıdır?","kitabın","üz","qabığı","kitab",2,"II növ təyini söz birləşməsində əsas tərəf qabığıdır."],
["Hansı sözdə ahəng qanunu pozulub?","kitablar","güllər","məktəbli","qapılar",0,"Qapı + lar: saitlər qalın ahənginə uyğundur."],
["Hansı sözün tərkibində leksik şəkilçi var?","evlər","evdə","evçi","evdən",2,"-çi yeni söz yaradan leksik şəkilçidir."],
["'Uşaqlar sevinclə oynayırdılar' cümləsində zərflik hansıdır?","uşaqlar","sevinclə","oynayırdılar","—",1,"Sevinclə hərəkətin tərzini bildirir."],
["Hansı cümlədə vergül düzgün işlənib?","Mən kitab oxuyuram.","Aysel dərsə hazırlaşır.","Bəli, mən razıyam.","Bu gün hava gözəldir.",2,"Təsdiq bildirən bəli sözündən sonra vergül qoyulur."],
["Hansı söz feili bağlamadır?","gülərək","gülən","gülmək","gülüş",0,"-araq şəkilçisi feili bağlama yaradır."],
["Hansı söz feili sifətdir?","oxuyaraq","oxuyan","oxumaq","oxudu",1,"-an şəkilçisi feili sifət yaradır."],
["Hansı cümlədə mübtəda buraxılıb?","Mən kitab aldım.","Dərs başladı.","Sabah gələcəyəm.","Quşlar uçur.",2,"Gələcəyəm xəbərinin mübtədası I şəxsdə gizlidir."],
["Hansı söz düzəltmə isimdir?","gözlük","göz","gözəl","görmək",0,"Göz + -lük şəkilçisi ilə düzəlib."],
["'Ağır' sözünün məcazi mənada işləndiyi birləşmə hansıdır?","ağır çanta","ağır yük","ağır xəbər","ağır daş",2,"Ağır xəbər məcazi mənadadır."],
["Hansı cümlədə tamamlıq var?","Uşaq yatdı.","Mən məktubu yazdım.","Günəş doğdu.","Quş uçdu.",1,"Məktubu təsirlik halda tamamlıqdır."],
["Hansı söz saydır?","beşinci","beşlik","beşər","beşlə",0,"Beşinci sıra sayıdır."],
["Hansı söz əvəzlikdir?","həmin","gözəl","sabah","yavaş",0,"Həmin işarə əvəzliyidir."],
["Hansı cümlə tabesiz mürəkkəb cümlədir?","O dedi ki, gələcək.","Günəş batdı, hava qaraldı.","Mən gələndə o getmişdi.","Kim çalışsa, qazanar.",1,"Hər iki tərəf müstəqil predikativ mərkəzdir."],
["Hansı sözdə mənsubiyyət şəkilçisi var?","evlər","evim","evdə","evdən",1,"-im I şəxsin təkinin mənsubiyyət şəkilçisidir."],
["Hansı sözün yazılışı düzgündür?","məsuliyyət","məhsuliyyət","mesuliyət","məsuliyət",0,"Düzgün yazılış məsuliyyətdir."],
["Hansı cümlədə xitab var?","Uşaqlar, sakit olun!","Uşaqlar sakitdir.","Uşaqlar oynayır.","Uşaqlar gəldi.",0,"Uşaqlar müraciət bildirən xitabdır."],
["'Dostluq' sözündə şəkilçi hansıdır?","-luq","-lıq","-tuq","-duq",1,"Dost + -luq; ahəngə görə -luq variantı işlənir."]
],
"Riyaziyyat": [
["48-in 25%-i neçədir?","10","12","14","16",1,"48 × 0,25 = 12."],
["3x − 7 = 11 tənliyində x-i tapın.","4","5","6","7",2,"3x = 18, x = 6."],
["Tərəfləri 6 sm və 8 sm olan düzbucaqlının sahəsi neçədir?","14","28","48","56",2,"S = 6 × 8 = 48 sm²."],
["2³ × 2⁴ ifadəsini sadələşdirin.","2⁷","2¹²","2¹","2⁴",0,"Eyni əsaslı qüvvətlər vurulanda üstlər toplanır."],
["√144 neçədir?","10","11","12","14",2,"12 × 12 = 144."],
["x² − 9 ifadəsini vuruqlara ayırın.","(x−9)(x+1)","(x−3)(x+3)","(x−3)²","(x+9)(x−1)",1,"Kvadratlar fərqi: a²−b²=(a−b)(a+b)."],
["Üçbucağın bucaqları 50° və 60°-dirsə, üçüncü bucaq neçədir?","60°","70°","80°","90°",1,"Üçbucağın daxili bucaqlarının cəmi 180°-dir."],
["5, 7, 9, 11 ədədlərinin ədədi ortası neçədir?","7","8","9","10",1,"(5+7+9+11)/4 = 8."],
["0,4 kəsrini faizə çevirin.","4%","20%","40%","400%",2,"0,4 × 100% = 40%."],
["x/4 = 7 olarsa, x neçədir?","11","21","28","32",2,"Hər iki tərəfi 4-ə vururuq: x=28."],
["Katetləri 3 və 4 olan düzbucaqlı üçbucağın hipotenuzu neçədir?","5","6","7","8",0,"Pifaqor teoremi: √(3²+4²)=5."],
["2(x+3)=18 tənliyinin həlli hansıdır?","x=3","x=6","x=9","x=12",1,"x+3=9, x=6."],
["Radiusu 5 sm olan çevrənin diametri neçədir?","5 sm","10 sm","15 sm","25 sm",1,"Diametr radiusun iki qatıdır."],
["3/5 + 1/5 cəmi neçədir?","3/5","4/5","4/10","1",1,"Məxrəclər eynidir: 4/5."],
["Ədədi 20% artırdıqda 60 alınır. İlkin ədəd neçədir?","40","45","50","55",2,"1,2x=60, x=50. Doğru cavab 50-dir."],
["5² − 3² ifadəsinin qiyməti neçədir?","8","16","25","34",1,"25−9=16."],
["Bir düz xətt üzərində yanaşı bucaqlardan biri 125°-dirsə, digəri neçədir?","45°","55°","65°","75°",1,"Yanaşı bucaqların cəmi 180°-dir."],
["x=−2 olduqda x²+3x ifadəsinin qiyməti neçədir?","−2","−1","2","10",0,"4−6=−2."],
["Ardıcıl iki natural ədədin cəmi 41-dir. Kiçik ədəd neçədir?","19","20","21","22",1,"20+21=41."],
["Düzbucaqlının perimetri 30 sm, uzunluğu 9 sm-dir. Eni neçədir?","5 sm","6 sm","7 sm","8 sm",1,"2(9+ en)=30, en=6."],
["|−13| ifadəsinin qiyməti neçədir?","−13","0","13","26",2,"Modul ədədin sıfırdan uzaqlığıdır."],
["Funksiya y=2x+1 olduqda x=4 üçün y-ni tapın.","7","8","9","10",2,"y=2·4+1=9."],
["6 və 8 ədədlərinin ƏKOB-u neçədir?","12","18","24","48",2,"ƏKOB(6,8)=24."],
["Qutuda 3 qırmızı və 2 mavi top var. Təsadüfi seçilən topun qırmızı olma ehtimalı neçədir?","2/5","3/5","1/2","3/2",1,"3 əlverişli hal / 5 mümkün hal = 3/5."],
["Tənasübdə 4/6 = x/9 olarsa, x neçədir?","4","5","6","7",2,"6x=36, x=6."]
]
};
const questions: Q[] = (Object.entries(rows) as Array<[Subject, typeof rows[Subject]]>).flatMap(([subject, items]) => items.map(([prompt,...rest], itemIndex)=>({subject,prompt,options:rest.slice(0,4) as string[],answer:rest[4] as number,explanation:rest[5] as string,essay:subject==="İngilis dili"&&itemIndex===25})));

const OFFICIAL_VIDEO_PAGE = "https://www.kaspi.edu.az/site/answer.php?id=174&sektor_id=1&sinif_id=9";
const isVoidQuestion = (subject: Subject, localIndex: number) =>
  (subject === "Azərbaycan dili" && [18,19,28,29].includes(localIndex)) ||
  (subject === "Riyaziyyat" && localIndex >= 21) ||
  (subject === "İngilis dili" && localIndex === 25);

function createDemoAnswerSheet() {
  const targets: Record<Subject, number> = {
    "Azərbaycan dili": 25,
    "Riyaziyyat": 21,
    "İngilis dili": 14
  };
  const result: Record<number, number> = {};
  (["Azərbaycan dili","Riyaziyyat","İngilis dili"] as Subject[]).forEach((subject) => {
    const group = questions.map((q, globalIndex) => ({q,globalIndex}))
      .filter(({q}) => q.subject === subject);
    const voidCount = group.filter(({q},localIndex) => isVoidQuestion(subject,localIndex)).length;
    const wrongCount = group.length - targets[subject] - voidCount;
    const eligible = group.map((entry,localIndex)=>({...entry,localIndex}))
      .filter(({localIndex}) => !isVoidQuestion(subject,localIndex) && localIndex >= 5)
      .sort((a,b) => (((a.localIndex * 37 + subject.length * 13) % 101) - ((b.localIndex * 37 + subject.length * 13) % 101)));
    const wrongSet = new Set(eligible.slice(0,wrongCount).map(x=>x.globalIndex));
    group.forEach(({q,globalIndex},localIndex) => {
      if (isVoidQuestion(subject,localIndex)) result[globalIndex] = -1;
      else if (wrongSet.has(globalIndex)) result[globalIndex] = (q.answer + 1 + (localIndex % 3)) % q.options.length;
      else result[globalIndex] = q.answer;
    });
  });
  return result;
}
const demoAnswerSheet = createDemoAnswerSheet();
export default function Kaspi(){
 const [started,setStarted]=useState(false);
 const [answers,setAnswers]=useState<Record<number,number>>({});
 const [index,setIndex]=useState(0);
 const [finished,setFinished]=useState(false);
 const [seconds,setSeconds]=useState(90*60);
 const [review,setReview]=useState(false);
 const [wrongOnly,setWrongOnly]=useState(false);
 const [workNumber,setWorkNumber]=useState("");
 const [showLookup,setShowLookup]=useState(false);
 const demoResult=workNumber.trim()==="146602";
 useEffect(()=>{if(!started||finished)return;const id=window.setInterval(()=>setSeconds(s=>Math.max(0,s-1)),1000);return()=>window.clearInterval(id)},[started,finished]);
 useEffect(()=>{if(seconds===0&&started&&!finished)setFinished(true)},[seconds,started,finished]);
 const score=useMemo(()=>questions.reduce((acc,q,i)=>{if(answers[i]===q.answer)acc[q.subject]++;return acc},{"İngilis dili":0,"Azərbaycan dili":0,"Riyaziyyat":0} as Record<Subject,number>),[answers]);
 const total=score["İngilis dili"]+score["Azərbaycan dili"]+score.Riyaziyyat;
 const current=questions[index];
 const fmt=(n:number)=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
 function restart(){setStarted(false);setFinished(false);setAnswers({});setIndex(0);setSeconds(90*60);setReview(false);setWrongOnly(false)}
 function finish(){setFinished(true);try{localStorage.setItem("kaspi-last-result",JSON.stringify({score,total,answers,finishedAt:new Date().toISOString()}))}catch{}}
 return <main className="kaspi-page">
  <header className="kaspi-header"><div className="kaspi-brand"><span>K</span><div><b>KASPI</b><small>TƏHSİL PORTALI</small></div></div><nav className="kaspi-site-nav"><a href="#kaspi-home">ANA SƏHİFƏ</a><a href="#kaspi-results">NƏTİCƏLƏR</a><a href="#kaspi-exams">SINAQLAR</a></nav></header>
  {!started&&!finished&&<section className="kaspi-lookup" id="kaspi-results"><div className="kaspi-lookup-heading"><div className="kaspi-lookup-icon"><FileText size={19}/></div><div><small>ŞƏXSİ NƏTİCƏLƏR</small><h2>Mənim nəticələrim</h2><p>Sınaq nəticənə baxmaq üçün iş nömrəni daxil et.</p></div></div><form className="kaspi-lookup-form" onSubmit={e=>{e.preventDefault();setShowLookup(true);}}><label htmlFor="kaspi-work-number">İş nömrəsi</label><div className="kaspi-lookup-input"><input id="kaspi-work-number" inputMode="numeric" maxLength={12} value={workNumber} onChange={e=>{setWorkNumber(e.target.value.replace(/\D/g,""));setShowLookup(false);}} placeholder="İş nömrəsini daxil et"/><button type="submit" disabled={!workNumber.trim()}><Search size={16}/> Nəticəni göstər</button></div></form>{showLookup&&(demoResult?<div className="kaspi-personal-result"><div className="kaspi-personal-result-top"><div><span className="kaspi-result-status"><i/> İMTAHAN NƏTİCƏSİ</span><h3>AQSİN ƏSƏDOV</h3><p>İş nömrəsi: <b>{workNumber}</b></p></div><div className="kaspi-total-score"><small>YEKUN BAL</small><strong>214</strong><span>/ 300 bal</span></div></div><div className="kaspi-score-table"><div className="kaspi-score-table-head"><span>FƏNN</span><span>DÜZGÜN CAVAB</span></div><div><b>Azərbaycan dili</b><strong>25</strong></div><div><b>Riyaziyyat</b><strong>21</strong></div><div><b>İngilis dili</b><strong>14</strong></div></div><div className="kaspi-result-foot"><Award size={16}/> Müstəqil sınaq nəticələri bölməsi.</div>
<div className="kaspi-answer-sheet">
  <div className="kaspi-answer-sheet-head"><div><small>CAVAB VƏRƏQİ</small><h4>Suallar üzrə nəticə</h4><p>Bu, göstərdiyin fənn ballarına uyğun hazırlanmış nümunə simulyasiyadır; rəsmi Kaspi cavab vərəqi deyil.</p></div><a href={OFFICIAL_VIDEO_PAGE} target="_blank" rel="noreferrer">Rəsmi video izahlar <ArrowRight size={14}/></a></div>
  {(["Azərbaycan dili","Riyaziyyat","İngilis dili"] as Subject[]).map(subject=>{
    const group=questions.map((q,globalIndex)=>({q,globalIndex})).filter(({q})=>q.subject===subject);
    const localScore=group.filter(({globalIndex},localIndex)=>isVoidQuestion(subject,localIndex)||demoAnswerSheet[globalIndex]===questions[globalIndex].answer).length;
    return <details className="kaspi-answer-subject" key={subject}>
      <summary><b>{subject}</b><span>{localScore}/{group.length} düzgün</span></summary>
      <div className="kaspi-answer-grid">
        {group.map(({q,globalIndex},localIndex)=>{
          const isVoid=isVoidQuestion(subject,localIndex);
          const chosen=demoAnswerSheet[globalIndex];
          const correct=!isVoid&&chosen===q.answer;
          const qNumber=subject==="Azərbaycan dili"?27+localIndex:subject==="Riyaziyyat"?57+localIndex:localIndex+1;
          return <article className={isVoid||correct?"is-correct":"is-wrong"} key={globalIndex}>
            <b className="kaspi-answer-q">{qNumber}</b>
            <span className="kaspi-answer-picked">{isVoid?"X":String.fromCharCode(65+chosen)}</span>
            <span className="kaspi-answer-key">{isVoid?"X":String.fromCharCode(65+q.answer)}</span>
            <strong>{isVoid?"DÜZDÜR · X":correct?"DÜZDÜR":"SƏHVDİR"}</strong>
            <a href={OFFICIAL_VIDEO_PAGE} target="_blank" rel="noreferrer" title={"Sual "+qNumber+" üçün rəsmi video izah"}>Video <ArrowRight size={12}/></a>
          </article>;
        })}
      </div>
    </details>;
  })}
  <div className="kaspi-answer-legend"><span className="green"/> Düzgün cavab <span className="red"/> Səhv cavab <b>X</b> Avtomatik düzgün</div>
</div></div>:<div className="kaspi-lookup-empty"><Search size={17}/><span>Bu iş nömrəsi üzrə nəticə tapılmadı. Nömrəni yoxlayıb yenidən cəhd et.</span></div>)}</section>}
  {!started&&!finished?<section className="kaspi-intro" id="kaspi-home"><div className="kaspi-orbit"><span>K</span><i/><i/><i/></div><div className="kaspi-kicker">KASPİTEST · ONLAYN QİYMƏTLƏNDİRMƏ</div><h1>Təhsil və<br/><em>nailiyyət.</em></h1><p>Sınaq nəticələrini yoxla, fənlər üzrə göstəricilərinə bax və biliklərini növbəti mərhələyə hazırla.</p><div className="kaspi-subject-grid" id="kaspi-exams">{(["İngilis dili","Azərbaycan dili","Riyaziyyat"] as Subject[]).map((s,i)=><article key={s}><small>0{i+1} / FƏNN</small><b>{s}</b><strong>{[26,30,25][i]} <small>sual</small></strong></article>)}</div><div className="kaspi-start-row"><div><Clock3 size={16}/><span>90 dəqiqəlik sınaq</span></div><button onClick={()=>setStarted(true)}>Sınağa başla <ArrowRight size={16}/></button></div><small className="kaspi-note">Hər sual 1 baldır. Maksimum nəticə: 81 bal. Bu, müstəqil hazırlanmış sınaq portalıdır və Kaspi-nin rəsmi nəticə sistemi ilə əlaqəli deyil.</small></section>
  : finished?<section className="kaspi-results"><div className="kaspi-kicker">SINAQ TAMAMLANDI</div><div className="kaspi-score-orb"><Trophy/><strong>{total}<small>/81</small></strong></div><h1>Nəticə <em>hesabatı</em></h1><p className="kaspi-result-caption">Düzgün cavabların: {total} · Səhv və boş: {81-total}</p><div className="kaspi-result-grid">{(["İngilis dili","Azərbaycan dili","Riyaziyyat"] as Subject[]).map((s,i)=><article key={s}><span>{s}</span><b>{score[s]} / {[26,30,25][i]}</b><div><i style={{width:(score[s]/[26,30,25][i]*100)+"%"}}/></div></article>)}</div><div className="kaspi-result-actions"><button onClick={()=>{setReview(true);setWrongOnly(true)}}>Səhv suallara bax ({questions.filter((q,i)=>answers[i]!==q.answer).length})</button><button className="secondary" onClick={()=>{setReview(true);setWrongOnly(false)}}>Bütün sualları göstər</button><button className="secondary" onClick={restart}><RotateCcw size={15}/> Yenidən başla</button></div>{review&&<div className="kaspi-review"><div className="kaspi-review-toolbar"><b>{wrongOnly?"SƏHV VƏ BOŞ SUALLAR":"BÜTÜN SUALLAR"}</b><button onClick={()=>setWrongOnly(v=>!v)}>{wrongOnly?"Bütün sualları göstər":"Yalnız səhvləri göstər"}</button></div>{[...questions].map((q)=>({q,originalIndex:questions.indexOf(q)})).sort((a,b)=>{const aw=!a.q.essay&&answers[a.originalIndex]!==a.q.answer;const bw=!b.q.essay&&answers[b.originalIndex]!==b.q.answer;return Number(aw)-Number(bw)||a.originalIndex-b.originalIndex;}).filter(({q,originalIndex})=>!wrongOnly||(!q.essay&&answers[originalIndex]!==q.answer)).map(({q,originalIndex})=><article key={originalIndex}><small>{originalIndex+1}. {q.subject}</small><p>{q.prompt}</p><b className={q.essay?"wrong":answers[originalIndex]===q.answer?"correct":"wrong"}>{q.essay?"Esse: boş saxlanılıb · Qiymətləndirilmir":answers[originalIndex]===q.answer?"DÜZDÜR · Sənin cavabın: "+q.options[answers[originalIndex]!]:"SƏHVDİR · Sənin cavabın: "+(answers[originalIndex]===undefined?"Boş":q.options[answers[originalIndex]])+" · Düzgün cavab: "+q.options[q.answer]}</b>{!q.essay&&<small>{q.explanation}</small>}</article>)}{questions.every((q,i)=>answers[i]===q.answer)&&wrongOnly&&<p className="kaspi-all-correct">Əla! Səhv və boş cavab yoxdur.</p>}</div>}</section>
  :<section className="kaspi-exam"><div className="kaspi-exam-top"><div><div className="kaspi-kicker">KASPI / 81 SUALLIQ SINAQ</div><h1>{current.subject}</h1></div><div className={"kaspi-timer "+(seconds<300?"urgent":"")}><Clock3 size={16}/>{fmt(seconds)}</div></div><div className="kaspi-progress"><span style={{width:((index+1)/81*100)+"%"}}/></div><div className="kaspi-exam-layout"><aside className="kaspi-question-nav"><div><b>SUALLAR</b><small>{Object.keys(answers).length}/81 cavablanıb</small></div><div className="kaspi-number-grid">{questions.map((_,i)=><button key={i} onClick={()=>setIndex(i)} className={(i===index?"active ":"")+(questions[i].essay?"essay":answers[i]!==undefined?"answered":"")}>{i+1}</button>)}</div><div className="kaspi-legend"><span/> Cavablanıb <i/> Cari sual</div></aside><article className="kaspi-question-card"><div className="kaspi-question-meta"><span>{current.subject}</span><small>SUAL {index+1} / 81</small></div><h2>{current.prompt}</h2><div className="kaspi-options">{current.essay?<div className="kaspi-essay-blank"><b>Esse sualı</b><p>Bu sual qəsdən boş saxlanılıb.</p></div>:current.options.map((option,i)=><button key={i} className={answers[index]===i?"selected":""} onClick={()=>setAnswers(prev=>({...prev,[index]:i}))}><span>{String.fromCharCode(65+i)}</span>{option}</button>)}</div><div className="kaspi-question-actions"><button className="prev" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Əvvəlki</button>{index<80?<button onClick={()=>setIndex(i=>i+1)}>Növbəti <ArrowRight size={15}/></button>:<button onClick={finish}><CheckCircle2 size={15}/> Sınağı bitir</button>}</div><div className="kaspi-exam-foot"><span>{current.subject==="İngilis dili"?"26 sual":current.subject==="Azərbaycan dili"?"30 sual":"25 sual"} · Hər sual 1 bal</span><button onClick={()=>setAnswers(prev=>{const n={...prev};delete n[index];return n})} disabled={answers[index]===undefined}>Cavabı sil</button></div></article></div></section>}
 </main>;
}
