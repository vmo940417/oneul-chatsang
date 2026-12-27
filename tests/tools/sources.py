# 근거 자료 페이지(sources.html)를 만든다: python3 tests/tools/sources.py
# 규칙(rules.js)의 문구를 고치거나 더하면 아래 R에도 근거를 적는다. 빠지면 tests/rules.js가 실패한다.
import html,os
K='https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn='
N='https://www.nccih.nih.gov/health/';KD='https://www.kidney.org/kidney-topics/';PM='https://pubmed.ncbi.nlm.nih.gov/';DK='https://www.niddk.nih.gov/health-information/'
A,B,C='원문 확인','초록·요약만 확인','검색 결과로만 확인'
# 출처: 이름, 주소, 확인한 내용, 확인 수준
S={
'bap':('오늘밥상 약·음식 주의 근거 자료','https://vmo940417.github.io/oneul-bapsang/sources.html','약별 허가사항·식약처 안내·논문 33개를 대조한 표. 찻상의 약 규칙은 밥상과 같은 기준을 씁니다.','같은 기준으로 정리한 자료'),
'cham':('미국 국립보완통합보건센터(NCCIH): 캐모마일',N+'chamomile','와파린과의 상호작용 보고, 돼지풀·국화 등 국화과 알레르기 주의, 임신·수유 중 안전성은 거의 알려지지 않음, 불면에는 효과를 확인하지 못함',A),
'gins':('NCCIH: 인삼',N+'asian-ginseng','혈당을 낮출 수 있어 당뇨가 있으면 상담, 자가면역질환을 악화시킬 수 있음, 임신 중에는 안전하지 않을 수 있음',A),
'herb':('NCCIH: 허브와 약의 상호작용',N+'providers/digest/herb-drug-interactions-science','허브 제품이 여러 약의 효과를 바꿀 수 있음. 인삼과 와파린 연구 결과는 엇갈림',A),
'cran':('NCCIH: 크랜베리',N+'cranberry','와파린과의 상호작용은 근거가 엇갈림. 와파린을 먹으면 먼저 상담',A),
'lic':('NCCIH: 감초',N+'licorice-root','고혈압, 심장·콩팥 질환이 있으면 적은 양으로도 심한 부작용과 관련. 임신 중 많은 양은 안전하지 않음',A),
'ginger':('NCCIH: 생강',N+'ginger','임신 중 메스꺼움에 도움이 될 수 있음. 대부분 보충제 연구. 임신 중에는 상담 권고',A),
'mint':('NCCIH: 페퍼민트',N+'peppermint-oil','먹는 페퍼민트 오일의 부작용으로 속쓰림. 페퍼민트차는 안전해 보임',A),
'gerd':('미국 NIDDK: 위식도역류와 식사',DK+'digestive-diseases/acid-reflux-ger-gerd-adults/eating-diet-nutrition','신 음식, 커피 등 카페인, 박하, 기름진 음식, 매운 음식이 증상과 흔히 관련. 탄산은 언급 없음',A),
'indig':('NIDDK: 소화불량과 식사',DK+'digestive-diseases/indigestion-dyspepsia/eating-diet-nutrition','탄산음료와 카페인 음료가 소화불량을 일으킬 수 있음',A),
'cirr':('NIDDK: 간경변과 식사',DK+'liver-disease/cirrhosis/eating-diet-nutrition','허브 제품은 먹기 전에 의사와 상담, 술은 완전히 끊기, 비살균 유제품 피하기',A),
'hemo':('NIDDK: 혈액투석과 식사',DK+'kidney-disease/kidney-failure/hemodialysis/eating-nutrition','투석 중에는 마시는 양을 기록하고, 칼륨·인이 많은 음료를 줄이거나 피함',A),
'dm':('NIDDK: 당뇨병과 건강한 생활',DK+'diabetes/overview/healthy-living-with-diabetes','설탕이 거의 없는 음료(물, 무가당 차·커피 등)를 고르도록 안내',A),
'pot':('미국 신장재단: 칼륨과 콩팥병',KD+'potassium-your-ckd-diet','오렌지주스·바나나 등을 칼륨이 많은 식품으로 분류',A),
'phos':('미국 신장재단: 인과 콩팥병',KD+'phosphorus-and-your-ckd-diet','짙은 색 콜라를 인이 많은 음료로 분류. 첨가물의 인은 모두 흡수됨',A),
'nkherb':('미국 신장재단: 허브 제품과 콩팥병',KD+'herbal-supplements-and-kidney-disease','감초 등 콩팥병에 피할 허브와 칼륨·인이 많은 허브 목록',A),
'nkfood':('미국 신장재단: 식품 안전',KD+'food-safety-must','비살균 주스, 씻지 않은 생채소를 위험이 큰 식품으로 분류(이식·투석 환자 등)',A),
'ata':('미국 갑상선학회: 저요오드 식단','https://www.thyroid.org/low-iodine-diet/','방사성요오드 치료 전 유제품은 적은 양만',A),
'gout':('미국류마티스학회 통풍 진료지침 (2020)','https://pmc.ncbi.nlm.nih.gov/articles/PMC10563586/','액상과당 섭취 제한을 조건부로 권고. 근거 확실성은 매우 낮음',A),
'lipid':('질병관리청 국가건강정보포털: 이상지질혈증',K+'6715','중성지방이 높으면 당분을 제한하고, 포화지방 섭취를 줄임',A),
'hf':('질병관리청 국가건강정보포털: 심부전',K+'3828','하루 1.5~2L 정도로 수분 섭취를 제한',A),
'kdca':('질병관리청 국가건강정보포털: 청소년의 카페인 음료 섭취',K+'6615','청소년 권고량은 몸무게 1kg당 2.5mg. 고카페인 음료는 한 캔(250~355mL)에 60~100mg. 심장질환자·임산부는 적은 양에도 민감할 수 있음',A),
'kdi':('KDI 경제정보센터: 식약처 카페인 섭취 권고량','https://eiec.kdi.re.kr/policy/materialView.do?num=288301&topic=L','성인 400mg, 임산부 300mg, 청소년 몸무게 1kg당 2.5mg 이하',A),
'nhsp':('영국 NHS: 임신 중 피할 음식','https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/','카페인 하루 200mg 이하(한국은 300mg), 허브차는 연구가 적어 하루 4잔 이하, 감초차와 술은 피함',A),
'nhsi':('영국 NHS: 불면','https://www.nhs.uk/conditions/insomnia/','자기 6시간 전부터 차·커피를 마시지 않도록 안내',A),
'nhsc':('영국 NHS: 기침','https://www.nhs.uk/conditions/cough/','꿀을 넣은 음료는 돌 전 아기에게 맞지 않음',A),
'seoul':('서울시: 음료 카페인 시험 (식약처 2021 자료 인용)','https://news.seoul.go.kr/economy/archives/572949','아메리카노 250mL에 132mg',A),
'sleep':('취침 전 카페인과 수면 시험 (2013)','https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807','12명 시험. 카페인 400mg을 자기 6시간 전에 먹어도 수면이 1시간 넘게 줄어듦',C),
'efsa':('유럽식품안전청: 카페인과 각성 (2014)','https://www.efsa.europa.eu/en/efsajournal/pub/3574','한 번에 75mg 이상일 때 각성 효과를 인정',C),
'mayobp':('메이요 클리닉: 카페인과 혈압','https://www.mayoclinic.org/diseases-conditions/high-blood-pressure/expert-answers/blood-pressure/faq-20058543','카페인이 혈압을 잠시 올릴 수 있음',C),
'mayo':('메이요 클리닉: 음료별 카페인','https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/caffeine/art-20049372','커피 237mL에 96mg만 다시 확인. 차·에스프레소·디카페인 수치는 이번 점검에서 다시 확인하지 못함','일부만 검색 결과로 확인'),
'mfds':('식약처: 음료류 이야기','https://www.mfds.go.kr/brd/m_629/view.do?seq=28','믹스커피 수치의 출처. 이번 점검에서는 사이트가 열리지 않음','이번 점검에서 다시 확인하지 못함'),
'unf':('커피와 콜레스테롤 메타분석 (2001)',PM+'11207153/','거르지 않은 커피는 총콜레스테롤과 LDL을 올리고, 거른 커피는 영향이 거의 없음',C),
'gt':('녹차와 와파린 증례 (1999)',PM+'10332534/','녹차를 하루 2~4L 마신 환자 1명의 INR이 낮아짐',C),
'iron':('차 마시는 시간과 철분 흡수 (2017)',PM+'29046302/','여성 12명 시험. 식사와 함께 마신 차가 철분 흡수를 줄였고, 1시간 뒤에 마시면 영향이 줄어듦',C),
'hib':('히비스커스와 혈압 메타분석 (2022)',PM+'34927694/','가짜약보다 수축기 혈압이 평균 7.1mmHg 더 내려감. 연구마다 결과 차이가 큼',C),
'komb':('콜로라도 주립대: 콤부차','https://www.chhs.colostate.edu/krnc/monthly-blog/the-dos-and-donts-of-kombucha/','임신·수유부, 어린이, 간·콩팥 질환자, 면역저하자는 피하도록 안내',C),
'coix':('임신 중 율무 이용에 관한 의견 (일본, 2018)','https://www.jstage.jst.go.jp/article/jcam/15/2/15_141/_article','학술지에 실린 의견문. 내용은 읽지 못함','제목만 확인'),
'anem':('영국 NHS: 철결핍빈혈','https://www.nhs.uk/conditions/iron-deficiency-anaemia/','철결핍빈혈이 있으면 차·커피·우유·유제품을 줄이도록 안내',A),
'ods':('미국 국립보건원: 철분','https://ods.od.nih.gov/factsheets/Iron-Consumer/','칼슘이 철분 흡수를 방해할 수 있어 시간을 나누면 도움이 될 수 있음',C),
}
OK,PART,CARE,MIX,NO='근거 확인','일부만 확인','근거보다 조심스럽게 적용','근거가 엇갈림','근거를 찾지 못해 조심스럽게 둠'
# 묶음 → (언제, 표시(H 위험 / O 주의 / G 안내), 앱 문구 조각들, 설명, 판단, 출처들)
R=[
('알레르기',[
 ('국화과 알레르기 × 캐모마일·국화차 등','H',['의 재료는 국화과 식물이에요'],'돼지풀·국화 등에 알레르기가 있으면 캐모마일에도 반응하기 쉽다고 합니다. 다른 국화과 차에도 같은 기준을 썼습니다.',PART,['cham']),
 ('알레르기로 고른 재료가 든 음료','H',['알레르기 성분('],'재료에 그 성분이 있으면 점수를 내지 않습니다. 의학 자료가 아니라 재료를 대조한 것이며, 제품마다 원재료가 다르니 포장지의 표시를 확인해야 합니다.','재료 대조',[])]),
('약과 음료',[
 ('자몽 × 자몽과 맞지 않는 약','H',['드시는 약과 자몽을 함께 먹으면'],'심바스타틴, 펠로디핀·니페디핀, 면역억제제, 콜키신 등은 허가사항이 자몽을 피하라고 합니다. 성분을 모르는 약에는 조심스러운 기준을 썼습니다.',OK,['bap']),
 ('자몽 × 와파린·모르는 약','O',['자몽은 함께 먹으면 안 되는 약이 많아요'],'와파린은 허가사항에 자몽이 나오지만 영향이 작다는 자료도 있습니다. 모르는 약은 확인할 수 없어 조심스럽게 두었습니다.',CARE,['bap']),
 ('자몽 × 아토르바스타틴·암로디핀·클로피도그렐 등','O',['자몽은 드시는 약을 더 세거나 약하게'],'약마다 영향이 다르고, 암로디핀은 영향이 거의 없다는 자료도 있습니다.',MIX,['bap']),
 ('자몽 × 와파린이 아닌 항응고제','O',['자몽은 피를 묽게 하는 약의 효과를'],'이론상 농도를 높일 수 있다는 자료와 가능성이 낮다는 자료가 함께 있습니다.',MIX,['bap']),
 ('자몽 × 갑상선 약','O',['자몽은 갑상선 약이 몸에 늦게'],'허가사항과 정부 안내가 흡수를 늦출 수 있다고 합니다.',OK,['bap']),
 ('캐모마일 × 와파린','O',['캐모마일이 와파린 효과를'],'상호작용이 보고되었습니다.',OK,['cham','herb']),
 ('쌍화차 × 모든 약','O',['한약재가 여러 가지 들어 있어요'],'쌍화차 자체를 다룬 자료는 찾지 못했습니다. 감초 등 한약재가 약에 영향을 줄 수 있다는 일반 자료를 근거로 두었습니다.',CARE,['herb','lic']),
 ('허브차 × 와파린·면역억제제·모르는 약','O',['허브차는 약의 효과를 바꿀 수'],'허브 제품이 약에 영향을 줄 수 있다는 일반 자료가 근거입니다. 차 종류마다 확인한 것은 아닙니다.',CARE,['herb']),
 ('말차 × 와파린','O',['말차에는 와파린 효과를'],'녹차를 하루 2~4L 마신 환자 1명의 사례가 있습니다. 말차를 직접 다룬 자료는 찾지 못했습니다. 말차는 찻잎을 통째로 마셔 조심스럽게 두었습니다.',CARE,['gt','bap']),
 ('인삼·홍삼차 × 와파린','O',['인삼·홍삼은 와파린 효과를'],'연구 결과가 엇갈립니다. 허가사항과 정부 안내는 주의하라고 합니다.',MIX,['herb','bap']),
 ('인삼·홍삼차 × 그 밖의 약','O',['인삼·홍삼은 혈당·혈압이나'],'혈당을 낮출 수 있고 일부 약과 상호작용할 수 있다고 합니다. 모든 약에 근거가 있는 것은 아닙니다.',CARE,['gins','herb']),
 ('크랜베리 × 와파린·모르는 약','O',['크랜베리는 와파린 같은'],'상호작용 여부는 근거가 엇갈립니다. 먼저 상담하라고 안내합니다.',MIX,['cran','bap']),
 ('녹즙 × 와파린','O',['와파린 효과를 줄일 수 있는 비타민 K가 많아요'],'비타민 K가 많은 잎채소는 갑자기 늘리지 말고 일정하게 먹도록 합니다.',OK,['bap']),
 ('커피·차·우유 × 철분제','O',['커피·차·우유는 철분이'],'커피·차·칼슘이 철분 흡수를 줄인다는 자료가 있습니다. ‘2시간’이라는 시간의 근거는 찾지 못했습니다(차는 1시간 간격 시험이 있음).',PART,['anem','iron','ods','bap']),
 ('커피·차·우유 × 갑상선 약','O',['커피·차·우유는 갑상선 약이'],'커피는 60분 뒤에 마시면 영향이 없었습니다. 우유는 함께 먹으면 흡수가 줄었다는 작은 시험이 있고, 차와 우유의 정확한 간격은 확인하지 못했습니다.',PART,['bap']),
 ('콩·두유 × 갑상선 약','O',['콩·두유는 갑상선 약이'],'정부 안내가 콩 식품은 약을 먹고 4시간 뒤에 먹으라고 합니다. 연구 근거는 제한적입니다.',PART,['bap']),
 ('카페인 × 테오필린','O',['천식약(테오필린)과 카페인'],'평소 마시는 커피로도 약의 배출이 줄었다는 6명 시험이 있습니다.',OK,['bap']),
 ('카페인 × 리튬','O',['카페인 양이 갑자기 바뀌면 리튬'],'커피를 끊은 뒤 농도가 오른 것으로 보이는 사례 2건이 있습니다.',PART,['bap']),
 ('카페인 × 일부 항생제','O',['일부 항생제는 카페인이'],'시프로플록사신에서 확인되었습니다. 같은 묶음의 다른 항생제는 다를 수 있습니다.',PART,['bap']),
 ('우유 × 일부 항생제','O',['우유는 일부 항생제가'],'시프로플록사신·테트라사이클린 등에서 확인되었습니다. 간격은 약마다 다릅니다.',PART,['bap']),
 ('카페인 × MAO 억제제·리네졸리드','O',['카페인이 혈압을 올릴 수 있어요. MAO'],'페넬진 허가사항이 지나친 카페인을 피하라고 합니다.',OK,['bap']),
 ('우유 × 레보도파','O',['우유는 파킨슨병 약(레보도파)이'],'허가사항은 단백질이 많은 식사가 흡수를 줄일 수 있다고 합니다. 우유 한 잔을 다룬 자료는 아닙니다.',PART,['bap']),
 ('과일주스 × 펙소페나딘','O',['과일주스는 알레르기약(펙소페나딘)이'],'허가사항과 시험으로 확인되었습니다. ‘4시간’의 근거는 찾지 못했습니다.',PART,['bap']),
 ('칼륨이 많은 음료 × 일부 혈압약·면역억제제','O',['드시는 약 때문에 몸에 칼륨이'],'ACE 억제제와 칼륨보존 이뇨제는 정부 안내로 확인했습니다. 나머지 약은 일부만 확인했습니다.',PART,['bap']),
 ('감초(쌍화차) × 고혈압·심부전·디곡신','O',['감초가 들어 있어요. 혈압을 올리고'],'고혈압이나 심장·콩팥 질환이 있으면 적은 양으로도 부작용과 관련이 있었습니다.',OK,['lic','bap']),
 ('아침 × 먹는 골다공증약','O',['먹는 골다공증약은 물로만'],'허가사항이 맹물로만 먹고 30분 또는 60분 뒤에 다른 것을 먹으라고 합니다.',OK,['bap'])]),
('임신·수유, 어린이·청소년',[
 ('임신·수유 × 카페인','O',['한 잔 카페인이 많은 편이에요. 임신부','카페인이 있어요. 임신부 권고량'],'식약처 권고량(하루 300mg 이하)을 따랐습니다. 영국은 200mg 이하로 더 엄격합니다.',OK,['kdi','nhsp']),
 ('임신·수유 × 허브차','O',['임신·수유 중에 마셔도 안전한지'],'캐모마일은 안전성이 거의 알려지지 않았고, 영국은 허브차를 하루 4잔 이하로 줄이라고 합니다.',OK,['cham','nhsp']),
 ('임신·수유 × 생강차','O',['임신 중 생강을 많이'],'도움이 될 수 있다는 연구가 있지만, 임신 중에는 상담을 권합니다.',OK,['ginger']),
 ('임신·수유 × 율무차','O',['율무는 임신 중에 피하는 재료로'],'국내에서 널리 알려진 이야기이지만, 사람에게 해롭다는 연구는 찾지 못했습니다.',NO,['coix']),
 ('임신·수유·어린이 × 콤부차','O',['발효 음료라 미량의 알코올이'],'미량의 알코올과 비살균 제품 때문에 피하도록 안내하는 자료가 있습니다.',PART,['komb','nhsp']),
 ('어린이·청소년 × 카페인','O',['어린이·청소년의 카페인 권고량은'],'하루에 몸무게 1kg당 2.5mg 이하입니다.',OK,['kdca','kdi'])]),
('질환',[
 ('당뇨·고혈압·심부전·면역저하 × 인삼·홍삼차','O',['인삼·홍삼은 혈당·혈압·면역에'],'혈당과 자가면역질환은 확인했습니다. 혈압과 심부전은 근거가 충분하지 않아 조심스럽게 두었습니다.',PART,['gins']),
 ('면역저하 × 녹즙','H',['면역이 떨어져 있을 때는 익히지 않은'],'비살균 주스와 씻지 않은 생채소는 위험이 큰 식품입니다.',OK,['nkfood']),
 ('콩팥병 × 칼륨이 많은 음료','O',['칼륨이 많은 편이에요. 콩팥병이'],'오렌지주스와 바나나는 칼륨이 많은 식품으로 확인했습니다. 다른 음료는 재료를 보고 넣었습니다.',PART,['pot','hemo']),
 ('콩팥병 × 한약재·허브차','O',['콩팥병이 있다면 한약재·허브차는'],'피해야 할 허브 목록이 따로 있습니다.',OK,['nkherb']),
 ('콩팥병 × 콜라','O',['콜라에는 인이라는 성분이'],'짙은 색 콜라는 인이 많은 음료입니다.',OK,['phos']),
 ('투석 × 모든 음료','G',['투석 중에는 하루에 마셔도 되는'],'마시는 양을 기록하도록 안내합니다.',OK,['hemo']),
 ('심부전 × 모든 음료','G',['마시는 물의 양을 제한받고 있다면'],'하루 1.5~2L 정도로 수분을 제한한다고 안내합니다.',OK,['hf']),
 ('심부전 × 카페인이 많은 음료','O',['카페인이 많은 편이에요. 심장 질환이'],'심장질환자는 적은 양에도 민감할 수 있다고 합니다. 심부전만 다룬 자료는 아닙니다.',PART,['kdca']),
 ('고혈압 × 카페인이 많은 음료','O',['카페인은 혈압을 잠시 올릴'],'잠시 올릴 수 있으며, 늘 마시는 사람에게는 영향이 작다고 합니다.',OK,['mayobp']),
 ('위식도역류 × 박하·카페인·신 음료·탄산','O',['박하는 속쓰림을','탄산은 위산이','카페인은 위산이','신맛이 강해'],'박하·카페인·신 음식은 확인했습니다. 탄산은 소화불량 자료에만 나오고, 역류 자료에는 언급이 없습니다.',PART,['gerd','mint','indig']),
 ('당뇨 × 단 음료','O',['당이 많은 편이에요. 덜 달게'],'설탕이 거의 없는 음료를 고르도록 안내합니다.',OK,['dm']),
 ('중성지방 높음 × 단 음료','O',['당이 많으면 중성지방이'],'중성지방이 높으면 당분을 제한하도록 안내합니다.',OK,['lipid']),
 ('통풍 × 단 음료','O',['단 음료는 통풍을 일으키는'],'진료지침은 액상과당을 줄이라고 하지만 근거의 확실성은 매우 낮다고 밝힙니다.',PART,['gout']),
 ('LDL 높음 × 우유·크림이 든 단 음료','O',['우유·크림이 든 단 음료는'],'포화지방 섭취를 줄이도록 안내합니다.',OK,['lipid']),
 ('LDL 높음 × 프렌치프레스','O',['종이 필터를 쓰지 않은 커피는'],'거르지 않은 커피가 LDL을 올렸다는 메타분석이 있습니다.',OK,['unf']),
 ('간질환 × 허브·한약재·녹즙','O',['허브·한약재·즙은 간에'],'허브 제품은 먹기 전에 의사와 상담하라고 합니다. 녹즙을 다룬 자료는 찾지 못했습니다.',PART,['cirr']),
 ('간질환·면역저하 × 콤부차','O',['발효 음료는 피하는 게 좋아요'],'간질환자와 면역저하자는 피하도록 안내하는 자료가 있습니다.',PART,['komb','nkfood']),
 ('방사성요오드 치료 준비 × 유제품','O',['유제품에는 요오드가 있어요'],'학회 안내는 유제품을 적은 양만 먹도록 합니다. 앱은 더 조심스럽게 피하라고 합니다.',CARE,['ata'])]),
('카페인과 잠',[
 ('잠들기 전·밤 × 카페인','O',['잠들기 전 카페인은'],'자기 6시간 전부터 차와 커피를 마시지 않도록 안내합니다.',OK,['nhsi','sleep']),
 ('저녁 × 카페인','O',['자기 6시간 전에 마신 카페인도'],'카페인 400mg으로 한 12명 시험입니다. 차 한 잔은 이보다 훨씬 적습니다.',PART,['sleep']),
 ('카페인에 예민함 × 카페인','O',['카페인에 예민하시면'],'사람마다 민감한 정도가 달라 직접 고른 분에게만 적용합니다.',OK,['kdca','kdi']),
 ('오늘 마신 카페인이 권고량을 넘을 때','O',['한 잔 더 마시면 오늘 카페인이'],'성인 400mg, 임산부 300mg, 어린이·청소년 몸무게 1kg당 2.5mg을 기준으로 합니다.',OK,['kdi'])]),
]
# 음료 설명에 나오는 연구 문구 (data.js의 facts 중 'r')
F=[('각성에 도움이 된 양은 한 번에 75mg 이상',['efsa'],OK),('각성 효과가 확인된 75mg보다는 적어요',['efsa'],OK),('임신 중 메스꺼움에 도움이 될 수 있다는 연구',['ginger'],OK),('감초는 고혈압이나 심장·콩팥 질환이',['lic'],OK),('혈압이 조금 내려갔다는 연구들이',['hib'],OK),('불면에 효과가 있다는 근거는 아직 부족해요',['cham'],OK)]
e=html.escape;order=[]
def ref(ks):
    for k in ks:
        if k not in order:order.append(k)
    return ' · 출처 '+' '.join(f'<a href="#s-{k}" aria-label="출처 {order.index(k)+1}">[{order.index(k)+1}]</a>' for k in ks) if ks else ''
LV={'H':'위험','O':'주의','G':'안내'};n=sum(len(x[1]) for x in R);body=''
for t,L in R:
    body+=f'<h2>{e(t)}</h2>'
    for w,lv,ms,ex,j,ks in L:
        body+=f'<section class="drug" data-q="{e(t+" "+w+" "+ex)}" data-m="{e("|".join(ms))}"><p class="f"><b>{e(w)}</b><span class="lv {lv}">{LV[lv]}</span></p><p>{e(ex)}</p><p class="ev">{j}{ref(ks)}</p></section>'
facts=''.join(f'<li data-f="{e(a)}">“…{e(a)}…” <span class="ev">{j}{ref(k)}</span></li>' for a,k,j in F)
caf='<ul><li>커피·홍차·녹차 등 17종은 메이요 클리닉 표에서 가져왔습니다.'+ref(['mayo'])+'</li><li>아메리카노 132mg(250mL)은 다시 확인했습니다.'+ref(['seoul'])+'</li><li>에너지음료 80mg(250mL)은 질병관리청이 밝힌 범위 안의 값입니다.'+ref(['kdca'])+'</li><li>믹스커피 53mg(100mL)은 식약처 자료입니다.'+ref(['mfds'])+'</li><li>출처를 찾지 못한 41종에는 앱에서 ‘추정’이라고 표시합니다.</li></ul>'
baby='<p>돌이 안 된 아기에게 꿀이 든 음료를 주지 말라는 안내는 영국 NHS 자료로 확인했습니다.'+ref(['nhsc'])+'</p>'
src=''.join(f'<li id="s-{k}"><a href="{e(S[k][1])}" target="_blank" rel="noopener">{e(S[k][0])}</a><p>{e(S[k][2])}</p><p class="ev">{S[k][3]}</p></li>' for k in order)
assert set(order)==set(S),set(S)-set(order)
P=f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>음료·건강 정보 근거 자료 · 오늘찻상</title>
<style>:root{{color-scheme:light dark;--bg:light-dark(#faf5ea,#15100a);--sf:light-dark(#fffdf8,#1f180f);--ink:light-dark(#241a10,#f4ece0);--mu:light-dark(#6b5a47,#b9a893);--ln:light-dark(#eadfcb,#3a2e20);--pick:light-dark(#96500f,#f0b25e)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.7 "Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere}}
main{{max-width:720px;margin:0 auto;padding:20px 16px 64px}}nav{{display:flex;justify-content:space-between;gap:12px}}a{{color:var(--pick);font-weight:700;display:inline-flex;align-items:center;min-height:44px;text-decoration:none}}
h1{{font-size:28px;line-height:1.3;margin:12px 0 4px}}h2{{font-size:20px;margin:32px 0 8px;padding-top:18px;border-top:1px solid var(--ln)}}p{{margin:8px 0}}ul{{padding-left:20px;margin:8px 0}}li{{margin:5px 0}}
.meta,.ev{{color:var(--mu);font-size:15px}}.box,.drug{{background:var(--sf);border:1px solid var(--ln);border-radius:14px;padding:12px 16px;margin:12px 0}}.drug p{{margin:4px 0}}.f{{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}}
.lv{{flex:none;font-size:14px;font-weight:700;border-radius:8px;padding:1px 9px;background:light-dark(#efe6d5,#33281a)}}.lv.H{{background:light-dark(#fbdcd9,#5a1f1b);color:light-dark(#8f1d14,#ffd3ce)}}.lv.O{{background:light-dark(#fde6c8,#51370f);color:light-dark(#7a4300,#ffdca8)}}.ev a{{padding:0 4px;min-width:32px;justify-content:center}}
input{{width:100%;font:inherit;color:inherit;background:var(--sf);border:1px solid var(--mu);border-radius:12px;padding:11px 14px;margin:4px 0}}label{{font-weight:700}}.src{{padding-left:28px}}.src li{{margin:14px 0;scroll-margin-top:12px}}.src p{{margin:0}}.src a{{line-height:1.5}}section[lang=en]{{margin-top:48px;scroll-margin-top:12px}}[hidden]{{display:none}}:focus-visible{{outline:3px solid var(--pick);outline-offset:2px}}</style>
<script>try{{const u=JSON.parse(localStorage.getItem('oneulchatsang.v1')||'{{}}').ui||{{}};if(u.bright==='light'||u.bright==='dark')document.documentElement.dataset.theme=u.bright}}catch(e){{}}</script>
</head>
<body><main>
<nav><a href="index.html#/about" id="back">‹ 오늘찻상으로</a><a href="#en">English</a></nav>
<h1>음료·건강 정보 근거 자료</h1><p class="meta">오늘찻상 · 확인한 날 2026년 12월 27일</p>
<div class="box"><p><b>의사·약사의 검수를 받은 자료가 아닙니다.</b> 앱의 건강 관련 주의 {n}가지를 AI의 도움으로 공개 자료와 대조한 결과입니다.</p><p>오늘찻상은 의료기기가 아니며 질병을 진단, 치료, 완화, 예방하지 않습니다. 이 내용을 이유로 드시던 약을 끊거나 바꾸지 말고, 의사·약사와 상담하세요.</p></div>
<h2>먼저 알아 두세요</h2><ul><li>여기에 없는 조합도 안전하다는 뜻이 아닙니다.</li><li>해외 기관 자료가 많아 국내 기준과 다를 수 있습니다.</li><li>출처마다 원문을 읽었는지, 검색 결과로만 확인했는지 적었습니다.</li><li>근거를 찾지 못한 내용도 숨기지 않고 그렇게 적었습니다.</li><li>맛, 분위기, 음식과의 어울림, ‘예부터 마셔 온 차’ 같은 이야기는 의학 근거가 아닙니다.</li></ul>
<h2>표시의 뜻</h2><ul><li><b>위험</b> 점수를 보여 주지 않습니다.</li><li><b>주의</b> 점수를 낮추고 추천에서 뺍니다.</li><li><b>안내</b> 알려 드리지만 추천될 수 있습니다.</li></ul>
<label for="q">약·질환·음료로 찾기</label><input id="q" type="search" placeholder="예: 와파린, 녹차, 임신" autocomplete="off"><p class="meta" id="none" role="status" hidden>이 자료에 없는 내용입니다. 의사나 약사에게 물어보세요.</p>
{body}
<h2>음료 설명에 쓴 연구 문구</h2><ul>{facts}</ul>{baby}
<h2>카페인 수치</h2>{caf}
<h2>출처</h2><ol class="src">{src}</ol>
<section id="en" lang="en"><h2>Sources for health information</h2><p><b>Not reviewed by a doctor or pharmacist.</b> This page lists the {n} health-related cautions used in Oneul Chatsang, checked against public sources with the help of AI on December 27, 2026. Each source is marked with how far it was checked, and cautions without supporting evidence are labelled as such.</p><p>Oneul Chatsang is not a medical device and does not diagnose, treat, cure or prevent any medical condition. A combination missing from this page is not necessarily safe. Please consult a doctor or pharmacist.</p></section>
</main><script>
const q=document.getElementById('q'),D=[...document.querySelectorAll('.drug')],N=document.getElementById('none');
q.oninput=()=>{{const v=q.value.replace(/\\s/g,'').toLowerCase();let n=0;D.forEach(x=>{{const s=!v||x.dataset.q.replace(/\\s/g,'').toLowerCase().includes(v);x.hidden=!s;n+=s}});N.hidden=!!n}};
document.getElementById('back').onclick=e=>{{if(document.referrer.startsWith(location.origin+'/')&&history.length>1){{e.preventDefault();history.back()}}}};
</script></body>
</html>
'''
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sources.html'),'w',encoding='utf-8').write(P);print(n,'가지, 출처',len(order))
