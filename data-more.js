/* 오늘찻상 음료 자료 2: 한 줄에 한 음료.
 * id|이름|그림|다른 이름|한 줄 맛|맛 6자리(단·쓴·떫·신·향·바디)|컨디션|음식|표시|카페인:출처:ml|계절(h/c/b)|대신|만드는 법|비법[|전통 이야기]
 * 표시: su1~3 당류, milk, carb, herb(약·임신 주의), aster 국화과, gins 인삼, lic 감초, gf 자몽, cran 크랜베리, vk 비타민K, k 칼륨, ferm 발효, prop 임신 주의로 알려진 재료, al:보리+대두 알레르기
 * 만드는 법: 종류;양;온도;초  (종류는 아래 HOW)
 */
(root=>{
const C=root.CHA||require('./data.js');
const dur=s=>s>=3600?`${s/3600}시간`:s>=60?`${Math.floor(s/60)}분${s%60?` ${s%60}초`:''}`:`${s}초`;
const HOW={
 leaf:(a,t,s)=>[['주전자와 잔을 뜨거운 물로 데워요.',`잎에 ${t}℃쯤 되는 물을 붓고 ${dur(s)} 우려요.`,'시간이 되면 끝까지 따라 내요. 오래 두면 떫어져요.'],'잎을 두 배로 넣어 진하게 우린 뒤 얼음에 부어요.'],
 herb:(a,t,s)=>[[`${t}℃쯤 되는 물을 부어요.`,`뚜껑을 덮어 향을 가두고 ${dur(s)} 우려요.`,'걸러서 향을 먼저 맡고 마셔요.'],'진하게 우려 식힌 뒤 얼음을 넣어요.'],
 grain:(a,t,s)=>[['물이 끓으면 재료를 넣어요.',`약한 불에서 ${dur(s)} 끓여요.`,'바로 건져 내요. 오래 두면 맛이 텁텁해져요.'],'식혀서 냉장고에 넣고 2~3일 안에 마셔요.'],
 boil:(a,t,s)=>[['재료를 깨끗이 씻어 찬물과 함께 올려요.',`끓기 시작하면 약한 불로 ${dur(s)} 더 끓여요.`,'체에 걸러 맛을 보고 꿀을 더해요.'],'차게 식혀 얼음을 띄워요.'],
 syrup:(a,t)=>[['잔에 청이나 꿀을 먼저 담아요.',t<40?'찬물을 부어요.':`${t}℃쯤 되는 물을 부어요. 너무 뜨거우면 향이 날아가요.`,'바닥까지 잘 저어 마셔요.'],'물을 탄산수로 바꾸고 얼음을 넣으면 에이드가 돼요.'],
 powder:(a,t)=>[['잔에 가루를 담아요.',`${t<40?'찬':t+'℃쯤 되는'} 물이나 우유를 조금 부어 덩어리 없이 먼저 풀어요.`,'나머지를 붓고 잘 저어요.'],'가루를 물에 조금 진하게 푼 뒤 찬물이나 찬 우유와 얼음을 넣어요.'],
 milk:(a,t)=>[['차나 커피를 진하게 준비해요.',`우유를 ${t}℃쯤으로 데워 고운 거품을 내요.`,'그 위에 우유를 천천히 부어요.'],'얼음과 찬 우유를 담고 진하게 만든 차나 커피를 위에 부어요.'],
 brewc:(a,t,s)=>[['원두를 내리기 직전에 갈아요.',`${t}℃쯤 되는 물로 ${dur(s)} 동안 추출해요.`,'다 내리면 바로 잔에 옮겨요. 오래 두면 써져요.'],'진하게 내려 얼음 위에 부어요.'],
 shot:(a,t,s)=>[['잔을 미리 데워요.',`${dur(s)} 동안 추출해요.`,'황금빛 거품(크레마)이 꺼지기 전에 바로 마셔요.'],'얼음과 함께 흔들면 거품이 고와요.'],
 cold:(a,t,s)=>[['재료를 찬물에 담가요.',`냉장고에서 ${dur(s)} 우려요.`,'고운 체에 걸러 마셔요.'],'그대로 얼음을 넣어 마셔요.'],
 ade:(a)=>[['잔에 과즙이나 청을 먼저 담아요.','얼음을 가득 넣어요.','탄산수를 천천히 붓고 한 번만 저어요.'],'얼린 과일을 얼음 대신 쓰면 싱거워지지 않아요.'],
 can:(a,t)=>[[`${t}℃쯤으로 차게 식혀요.`,'잔도 함께 차게 두면 맛이 오래가요.','잔을 기울여 벽을 따라 부어요.'],'큰 얼음을 쓰면 천천히 녹아 싱거워지지 않아요.'],
 blend:(a)=>[['재료를 깨끗이 씻어 작게 잘라요.','믹서에 넣고 곱게 갈아요.','갈자마자 마셔요. 두면 향이 날아가요.'],'얼음 대신 과일을 얼려 갈면 진하고 시원해요.'],
 shake:(a)=>[['재료를 모두 차갑게 준비해요.','믹서에 한꺼번에 넣고 거품이 날 때까지 갈아요.','너무 걸쭉하면 물이나 우유를 조금씩 더해요.'],'얼음을 넉넉히 넣어 갈면 더 시원해요.'],
 ein:()=>[['크림에 설탕을 조금 넣고 흐를 만큼만 저어 차게 둬요.','뜨거운 물에 에스프레소를 부어 진한 커피를 만들어요.','숟가락 뒷면에 대고 크림을 천천히 올려요.'],'커피를 얼음으로 식힌 뒤 크림을 올려요.'],
 warm:(a,t)=>[['냄비를 약한 불에 올려요.',`저어 가며 ${t}℃쯤까지 데워요.`,'끓기 전에 불을 꺼요.'],'데우지 않고 차게 마셔도 좋아요.'],
 dessert:(a)=>[['잔을 냉동실에서 차게 식혀요.','차가운 재료를 먼저 담아요.','마지막 재료를 올리고 바로 즐겨요.'],'원래 차갑게 즐기는 음료예요.']
};
const T={
'차':`
hyunminokcha|현미녹차|🍵|겐마이차|구수한 볶은 현미와 녹차|122042|focus2 relax2 rain2 full1 sleep-2|meal3 tteok3 oily2 cake1||20:est:237|b|memil|leaf;잎 3g · 물 200ml;85;60|현미가 떫은맛을 눌러 줘 녹차가 어려운 분께 좋아요.
hojicha|호지차|🍵|볶은녹차,호우지차|센 불에 볶아 군밤 같은 향|211053|relax3 rain3 cold2 guest1 focus1 sleep-1|tteok3 cake2 meal3 bread2||20:est:237|b|bori|leaf;잎 3g · 물 200ml;95;40|끓는 물로 짧게 우려야 볶은 향이 살아나요.
sencha|센차|🍵|전차,일본녹차|싱그러운 풀향과 또렷한 감칠맛|223142|focus3 wake1 guest2 relax1 sleep-2|tteok3 meal2 oily2||29:mayo:237|b|bori|leaf;잎 4g · 물 200ml;75;60|두 번째 잔은 더 뜨거운 물로 10초만 우려요.
gyokuro|옥로|🍵|교쿠로|그늘에서 키운 진한 감칠맛|321054|guest3 focus3 relax2 sleep-2|tteok3 cake1||60:est:80|b|sencha|leaf;잎 5g · 물 60ml;55;120|미지근한 물로 천천히 우려야 단맛이 나와요.
longjing|용정차|🍵|룽징,서호용정|볶은 콩처럼 고소한 녹차|222042|guest3 focus2 relax2 sleep-2|tteok2 meal2 cake1||29:mayo:237|b|hyunminokcha|leaf;잎 3g · 물 200ml;80;120|유리잔에 우리면 잎이 서는 모습까지 즐길 수 있어요.
jasmine|자스민차|🌸|재스민,말리화차|꽃향이 먼저 퍼지는 녹차|122052|relax3 guest3 full1 focus2 sleep-2|oily3 meal3 cake2||29:mayo:237|b|chamomile|leaf;잎 3g · 물 200ml;80;90|기름진 중식과 특히 잘 어울려요.
hwangcha|황차|🍵|옐로티|살짝 발효해 순하고 달큰|311033|relax3 guest2 rain2 cold1 sleep-2|tteok3 meal2 cake1||30:est:237|b|bori|leaf;잎 4g · 물 200ml;85;120|떫은맛이 적어 차를 처음 드시는 분께 좋아요.
tieguanyin|철관음|🫖|티에관인|난꽃 향과 맑은 단맛|222053|guest3 focus2 relax2 rain1 sleep-2|oily3 tteok2 meal2||38:est:237|b|oolong|leaf;잎 5g · 물 150ml;95;45|잎이 많이 부푸니 주전자를 절반만 채워요.
dongfang|동방미인|🫖|오리엔탈 뷰티,백호오룡|익은 과일과 꿀 같은 향|422153|guest3 relax3 rain2 focus1 sleep-2|cake3 tteok2 choc1||38:est:237|b|rooibos|leaf;잎 4g · 물 200ml;85;120|85℃로 살짝 낮춰야 꿀 향이 또렷해요.
wuyi|무이암차|🫖|대홍포,암차|바위처럼 묵직한 볶은 향|232055|rain3 cold3 relax2 focus1 sleep-2|oily3 meal3 choc2||38:est:237|c|boicha|leaf;잎 6g · 물 150ml;100;30|작은 잔에 나눠 여러 번 우려 마셔요.
saengcha|생보이차|🫖|보이생차|쌉쌀함 뒤에 오는 단맛|233143|focus2 guest2 wake1 full-1 sleep-2|oily3 meal2||35:est:237|b|boicha|leaf;잎 5g · 물 200ml;95;20|첫 물은 버리고, 쓰면 시간을 5초씩 줄여요.
darjeeling|다즐링|🫖|홍차의 샴페인|청포도 같은 향의 가벼운 홍차|123252|guest3 focus2 relax2 rain2 wake2 sleep-2|cake3 bread3 tteok1||48:mayo:237|b|rooibos|leaf;잎 3g · 물 300ml;93;150|우유 없이 그대로 마셔야 향이 살아요.
assam|아쌈|🫖|아삼|구수한 맥아 향이 진한 홍차|243145|wake2 cold2 rain2 focus2 sleep-2|bread3 cake2 oily2||48:mayo:237|c|hongcha|leaf;잎 3g · 물 300ml;98;240|밀크티를 만들 때 가장 잘 맞는 잎이에요.
decafgreen|디카페인 녹차|🍵|디카프 녹차|카페인을 덜어 낸 풋풋한 녹차|112132|relax3 rain2 focus2 full1 sleep0 wake-2|tteok3 meal2 oily2||2:est:237|b|bori|leaf;잎 2g 또는 티백 1개 · 물 150ml;70;90|카페인이 조금은 남아 있어요. 오래 우리면 떫어져요.
decafblack|디카페인 홍차|🫖|디카프 홍차|카페인을 덜어 낸 구수한 홍차|123133|relax3 rain3 cold2 sleep0 wake-2|cake3 bread3 choc2||3:est:237|b|rooibos|leaf;잎 3g 또는 티백 1개 · 물 300ml;95;180|우유를 넣으면 밤에도 부드럽게 마실 수 있어요.
ceylon|실론티|🫖|우바,누와라엘리야|밝고 산뜻한 홍차|123243|wake2 focus2 guest2 rain2 sleep-2|cake3 bread2 oily2||48:mayo:237|b|rooibos|leaf;잎 3g · 물 300ml;96;180|아이스티로 만들기 좋은 맑은 빛깔이에요.
lapsang|랍상소우총|🪵|정산소종,훈연홍차|소나무 연기를 입힌 홍차|133054|rain3 cold3 focus2 wake2 sleep-2|oily3 choc2 meal1||48:mayo:237|c|hojicha|leaf;잎 2g · 물 300ml;97;150|훈제 연어나 고기처럼 짭짤한 음식과 드셔 보세요.
chai|차이|🫖|마살라차이,짜이|향신료를 넣고 끓인 밀크티|422055|cold3 rain3 relax2 wake1 sleep-2|bread3 spicy3 cake1|su2 milk|48:est:240|c|rooibos|boil;홍차 5g · 향신료 · 물과 우유 120ml씩;95;300|카다멈은 껍질을 눌러 터뜨려야 향이 나와요.
lemontea|레몬홍차|🍋|레몬티|홍차에 레몬 한 조각의 산뜻함|223442|throat1 cold2 hot1 guest2 wake1 sleep-2|cake3 oily2 bread1|su1|48:mayo:237|b|lemonginger|leaf;홍차 3g · 물 300ml · 레몬;95;120|레몬은 마시기 직전에 넣고 1분 안에 건져요.
peachtea|복숭아 아이스티|🍑|아이스티,피치티|달콤한 복숭아 향의 시원함|512241|hot3 guest2 relax1 sleep-2|oily2 spicy2 cake1|su3 al:복숭아|26:mayo:237|h|omija|powder;아이스티 가루 1봉 · 물 250ml;60|가루를 뜨거운 물 조금에 먼저 녹여야 맑아요.
bubble|버블티|🧋|타피오카,쩐주나이차|쫀득한 펄과 달콤한 밀크티|511035|relax2 guest1 hot2 full-1 sleep-2|spicy2 oily1|su3 milk|48:est:350|h|milktea|milk;홍차 6g · 우유 200ml · 펄;60|펄은 삶아 시럽에 재워 두면 굳지 않아요.
malchalatte|말차라떼|🍵|녹차라떼,그린티라떼|쌉쌀한 말차와 부드러운 우유|331055|focus2 relax2 rain2 wake2 cold2 sleep-2|cake2 choc3 tteok3|su2 milk|90:est:355|b|cocoa|powder;말차 3g · 우유 240ml;65|카페 제품은 카페인 차이가 커요. 최대 4배까지 벌어졌다는 조사가 있어요.
thaitea|타이 밀크티|🧋|차옌|연유와 향신료의 진한 단맛|512045|hot2 relax2 guest1 full-1 sleep-2|spicy3 oily2|su3 milk|48:est:300|h|rooibos|milk;홍차 6g · 연유 2큰술 · 우유 100ml;60|매운 태국 음식과 함께 드시면 입안이 편해져요.`,
'전통차':`
memil|메밀차|🌾|쓴메밀차,소바차|볶은 메밀의 진한 고소함|110043|relax3 rain2 sleep2 cold1 hot1 full1|meal3 oily2 spicy1 tteok2|al:메밀|0::200|b|hyunmi|grain;볶은 메밀 10g · 물 1L;100;180|우리고 남은 메밀은 밥에 넣어 드셔도 좋아요.
hyunmi|현미차|🍚|볶은현미차|누룽지 같은 편안한 구수함|210032|relax3 sleep2 hang2 full1 cold1|meal3 tteok2 spicy2||0::200|b|bori|grain;볶은 현미 20g · 물 1L;100;600|팬에 한 번 더 볶으면 향이 살아나요.
gyeolmyeong|결명자차|🫘|결명자|볶은 씨앗의 구수하고 묵직한 맛|121033|focus1 relax2 hot1 sleep1|meal3 oily2|herb|0::200|b|bori|grain;볶은 결명자 10g · 물 1L;100;600|진하면 써요. 옅은 갈색에서 불을 끄세요.
dunggulle|둥굴레차|🌾|둥굴레|숭늉처럼 달큰하고 구수함|310043|relax3 sleep2 rain2 cold1 hot1|meal3 tteok2 spicy2||0::200|b|bori|grain;볶은 둥굴레 10g · 물 1L;100;900|티백은 5분이면 충분해요.
yulmu|율무차|🥣|율무|걸쭉하고 고소한 한 잔|410035|cold3 relax2 rain2|bread2 tteok2|su2 prop al:견과류+땅콩|0::150|c|hyunmi|powder;율무차 1봉 · 물 130ml;85|견과가 든 제품이 많아요. 알레르기가 있다면 원재료를 보세요.
insam|인삼차|🫚|수삼차|쌉쌀한 흙향과 은은한 단맛|241054|cold3 guest2 rain1|tteok3|su1 gins herb|0::150|c|daechu|boil;수삼 1뿌리 · 대추 5개 · 물 1L;95;2400|꿀을 넣으면 쓴맛이 부드러워져요.|기운이 없을 때 마셔 온 차예요.
hongsam|홍삼차|🫚|홍삼|찐 삼의 깊고 쌉쌀한 맛|231055|cold3 guest2|tteok3|su1 gins herb|0::150|c|daechu|powder;홍삼차 1봉 · 물 120ml;80|대추차에 섞으면 쌉쌀함이 순해져요.|기운이 없을 때 마셔 온 차예요.
gugija|구기자차|🔴|구기자|말린 붉은 열매의 은은한 단맛|311132|relax2 cold2 guest1|tteok3 meal1|herb|0::200|b|daechu|boil;구기자 15g · 물 1L;95;1200|마른 팬에 살짝 볶으면 비린 맛이 사라져요.
mogwa|모과차|🍐|모과청|향긋하고 새콤달콤한 겨울 차|512353|throat3 cold3 rain2 relax1|tteok2 cake1|su3|0::200|c|yuja|syrup;모과청 2큰술 · 물 180ml;85|모과는 떫어서 청으로 재워야 맛있어요.|목이 칼칼할 때 마셔 온 차예요.
maesil|매실차|🟢|매실청|새콤달콤 입맛 도는 맛|411441|full2 hot3 gym1 hang2 guest1|oily3 meal2 spicy1|su3|0::200|h|omija|syrup;매실청 2큰술 · 물 200ml;60|매실청 1숟가락에 물 5숟가락이 알맞아요. 얼음을 넣을 때는 물을 6숟가락까지 늘려도 돼요.|속이 더부룩할 때 마셔 온 차예요.
doraji|도라지차|🤍|길경차|쌉쌀하고 은은한 뿌리 향|231043|throat3 cold2 rain1|tteok3|su1 herb|0::200|c|baesuk|boil;말린 도라지 10g · 배 반 개 · 물 1L;95;1800|배를 함께 끓이면 쓴맛이 줄어요.|목이 칼칼할 때 마셔 온 차예요.
baesuk|배숙|🍐|배차,배생강차|배를 통째로 달인 달콤함|510143|throat3 cold3 guest2 relax1 rain1|tteok3|su2|0::200|c|mogwa|boil;배 1개 · 생강 3쪽 · 통후추 · 물 800ml;95;1800|배에 통후추를 박아 끓이면 은근한 알싸함이 돌아요.|목이 칼칼할 때 마셔 온 음료예요.
ueong|우엉차|🪵|우엉|볶은 뿌리의 구수한 단맛|211043|relax2 hot1 rain1 full1 sleep1|meal3 oily3 tteok1|al:국화과|0::200|b|dunggulle|grain;볶은 우엉 5g · 물 1L;100;600|여러 번 볶은 우엉일수록 흙내가 덜해요.
yeonip|연잎차|🪷|연잎|맑은 풀향의 담백한 차|111041|relax3 guest3 rain2 hot1|oily2 tteok3 meal2|herb|0::200|b|bori|herb;연잎 3g · 물 500ml;95;180|찻그릇에 넉넉히 우려 여럿이 나누기 좋아요.
gukhwa|국화차|🌼|감국차|가을 들꽃의 맑은 향|221051|relax3 guest3 throat1 sleep2 rain2|tteok3 cake1|herb al:국화과|0::200|b|yeonip|herb;말린 국화 5송이 · 물 250ml;90;120|유리 주전자에 우리면 꽃이 피는 모습이 보여요.
ssuk|쑥차|🌿|애엽차|봄 들판의 짙은 쑥 향|131053|cold3 rain2 relax2|tteok3|herb al:국화과|0::200|c|dunggulle|herb;말린 쑥 3g · 물 300ml;90;120|2분을 넘기면 써지니 짧게 우려요.
gamnip|감잎차|🍃|감잎|순하고 부드러운 잎차|211132|relax2 sleep2 throat1 hot1|tteok2 meal2|herb|0::200|b|yeonip|herb;감잎 3g · 물 300ml;75;300|끓는 물보다 식힌 물로 우려야 순해요.
hobak|호박차|🎃|늙은호박차|달큰하고 포근한 노란 차|411034|relax2 cold2 sleep1 rain1|tteok2 meal1||0::200|c|corn|grain;볶은 호박 15g · 물 1L;100;900|팥을 조금 넣으면 고소함이 더해져요.
misu|미숫가루|🥛|미싯가루,선식|여러 곡물을 볶은 든든한 맛|410045|hot3 gym2 wake1 full-1|tteok1 meal0|su2 al:보리+대두|0::300|h|hyunmi|powder;가루 3큰술 · 물이나 우유 250ml;20|물에 먼저 풀고 우유를 부어야 뭉치지 않아요. 우유를 못 드시면 물로만 타세요.
kong|검은콩차|🫘|서리태차,콩차|볶은 콩의 진한 고소함|211044|relax2 cold2 rain1 sleep1|meal3 tteok2 oily1|al:대두|0::200|b|bori|grain;볶은 검은콩 30g · 물 1L;100;600|콩은 껍질이 터질 때까지 볶아야 비리지 않아요.
mindeulle|민들레차|🌼|민들레뿌리차,포공영|커피를 닮은 쌉쌀한 뿌리 맛|131043|focus1 relax1 rain1|oily2 bread2|herb al:국화과|0::200|b|dunggulle|boil;볶은 뿌리 5g · 물 500ml;95;600|진하게 볶은 것을 고르면 커피 대신으로 좋아요.
dwaeji|돼지감자차|🥔|뚱딴지차|볶은 뿌리채소의 고소한 단맛|310033|relax2 hot1 rain1|meal3 oily2|al:국화과|0::200|b|dunggulle|grain;볶은 돼지감자 10g · 물 1L;100;600|많이 마시면 배에 가스가 찰 수 있어요.
sgdaechu|생강대추차|🫚|대추생강차|알싸함을 감싼 대추의 단맛|411054|cold3 throat2 rain3 relax2 sleep1|tteok3 cake1|su2|0::200|c|daechu|boil;생강 20g · 대추 10개 · 물 1L;95;1800|생강은 절반만 먼저 넣고 나머지는 끝에 넣어 향을 살려요.
gyepi|계피차|🟤|시나몬티|달콤하게 퍼지는 나무 향|221052|cold3 rain2 relax1 guest1|tteok3 cake3 bread2|herb|0::200|c|sujeong|boil;통계피 10g · 물 1L;95;1200|가루보다 통계피를 써야 국물이 맑아요.
jehotang|제호탕|🟣|오매차|궁중에서 마신 새콤한 여름 음료|431453|hot3 guest3 full1 gym1|tteok3 oily2|su3 herb|0::200|h|maesil|syrup;제호탕 원액 1큰술 · 찬물 200ml;10|얼음물에 타서 작은 잔에 내요.|단오 무렵 더위에 마셔 온 음료예요.
sungnyung|숭늉|🍚|누룽지차|밥 짓고 난 뒤의 따뜻한 구수함|200023|hang3 full2 relax2 cold2 sleep2 throat1|meal3 spicy3 oily2||0::250|c|hyunmi|grain;누룽지 40g · 물 500ml;100;420|누룽지를 살짝 태우듯 구우면 향이 깊어져요.
honey|꿀물|🍯|꿀차|부드럽게 넘어가는 단맛|500033|hang3 throat3 relax2 cold2 sleep2 gym1|tteok1 bread1|su3|0::200|b|hyunmi|syrup;꿀 1큰술 · 물 200ml;60|돌이 안 된 아기에게는 꿀을 주면 안 돼요.|숙취가 있을 때 마셔 온 음료예요.
lemonginger|레몬생강차|🍋|진저레몬티|상큼함 뒤에 오는 알싸함|311452|throat3 cold3 rain2 hang1 focus1|cake1 oily2 tteok1|su2|0::200|c|yuja|syrup;레몬생강청 2큰술 · 물 180ml;80|신맛이 강하면 꿀을 조금 더해요.
heotgae|헛개차|🌳|헛개나무차|담백하고 옅은 나무 향|211032|hang2 hot2 gym1 relax1|meal3 oily2 spicy2|herb|0::300|b|bori|boil;헛개 열매 15g · 물 1L;95;1800|차게 식히면 물처럼 마시기 편해요.|술 마신 다음 날 찾는 차예요.`,
'허브차':`
lavender|라벤더|💜|라벤더티|보랏빛 꽃밭 같은 향|121051|sleep3 relax3 rain2 guest1|cake3 bread1|herb|0::240|b|chamomile|herb;꽃 1g · 물 240ml;90;240|많이 넣으면 비누 향이 나요. 조금만 넣으세요.
balm|레몬밤|🍃|멜리사|순한 레몬 향의 부드러운 잎|211241|relax3 sleep3 hot1 full1|cake2 bread1|herb|0::240|b|verbena|herb;잎 2g · 물 240ml;95;300|생잎이라면 넉넉히 넣고 우려요.
lgrass|레몬그라스|🌾|레몬글라스|시원하고 깔끔한 레몬 향|111251|full2 hot2 focus2 relax2 sleep1|spicy3 oily3 meal2|herb|0::240|h|mint|herb;줄기 2g · 물 240ml;95;300|매콤한 동남아 음식과 잘 어울려요.
verbena|레몬버베나|🍋|버베나,버벤|우아한 레몬 향과 옅은 단맛|211151|sleep3 relax3 full1 guest2|cake3 tteok1|herb|0::240|b|balm|herb;잎 2g · 물 240ml;95;300|식사가 끝난 저녁상에 내기 좋아요.
rosehip|로즈힙|🌹|들장미열매|새콤한 붉은 열매 맛|212432|hot2 gym1 guest2 relax1|cake3 bread2 choc2|herb|0::240|b|hibiscus|herb;열매 3g · 물 240ml;95;420|열매가 단단하니 7분 이상 충분히 우려요.
rosemary|로즈메리|🌿|로즈마리|솔잎처럼 또렷하고 시원한 향|121052|focus3 full1 cold1 relax1|oily3 bread2 meal1|herb|0::240|b|mint|herb;잎 1g · 물 240ml;95;240|향이 강해요. 한 줄기면 충분해요.
spear|스피어민트|🌿|스페어민트,애플민트|부드럽고 달콤한 박하 향|211041|full2 hot2 relax2 sleep1 throat1|choc3 oily2 cake1|herb mint|0::240|b|mint|herb;잎 2g · 물 240ml;95;300|페퍼민트가 맵게 느껴지는 분께 좋아요.
fennel|펜넬|🌱|회향차|달콤하고 시원한 향|311042|full2 relax2 cold1|oily3 spicy2 meal2|herb|0::240|b|mint|herb;씨 2g · 물 240ml;98;420|씨를 살짝 빻아야 향이 나와요.|식사 뒤에 마셔 온 차예요.
linden|린덴|🌳|보리수꽃차,틸리아|꿀 향이 도는 연한 꽃차|211041|sleep3 relax3 throat1 cold2|cake2 tteok1|herb|0::240|c|chamomile|herb;꽃 2g · 물 240ml;95;300|꿀을 조금 넣으면 꽃향과 이어져요.
rose|장미차|🌹|로즈티,로즈버드|은은하게 퍼지는 장미 향|212151|guest3 relax3 rain2|cake3 choc3 tteok1|herb|0::240|b|hibiscus|herb;꽃봉오리 5개 · 물 240ml;85;240|홍차에 두세 송이 섞어도 멋져요.
elder|엘더플라워|🤍|딱총나무꽃차|청포도 닮은 달콤한 꽃향|311141|hot2 guest3 relax2|cake3 bread1|herb|0::240|h|linden|herb;꽃 2g · 물 240ml;90;300|식혀서 탄산수를 섞으면 여름 음료가 돼요.
echi|에키네시아|🌸|에키나시아|풀향이 강한 담백한 꽃차|121032|throat1 cold2|bread1|herb al:국화과|0::240|c|linden|herb;꽃과 잎 2g · 물 240ml;95;480|페퍼민트와 섞으면 마시기 편해요.
mate|마테차|🧉|예르바마테|불에 그을린 향이 나는 쌉쌀한 남미 차|143044|wake3 focus3 sleep-2 full-1|oily3 meal2 bread1|herb|85:est:237|b|rosemary|herb;잎 5g · 물 240ml;75;240|끓는 물을 부으면 많이 써져요. 75℃를 지켜요.
bpea|버터플라이피|🔵|나비완두꽃차,블루티|파란 빛깔의 순한 꽃차|110021|guest3 relax2 hot2 sleep1|cake2 tteok2|herb|0::240|b|yeonip|herb;꽃 5송이 · 물 240ml;95;240|레몬을 넣으면 파랑이 보라로 바뀌어요.`,
'커피':`
coldbrew|콜드브루|🧊|더치커피,콜드브류|찬물로 우려 둥글고 부드러움|231144|wake3 focus3 hot3 sleep-2 hang-2|cake3 choc3 bread2||150:est:300|h|decaf|cold;굵게 간 원두 60g · 물 700ml;4;43200|진하게 나오니 물이나 우유를 섞어 드세요.
cappu|카푸치노|☕|카푸치노커피|폭신한 거품과 진한 커피|230044|wake2 cold3 rain3 relax1 sleep-2 hang-2|bread3 cake2 choc1|su1 milk|75:est:180|c|decaflatte|milk;에스프레소 1샷 · 우유 120ml;62|거품을 두툼하게 올리고 계핏가루를 뿌려요.
flat|플랫화이트|☕|플랫 화이트|얇은 거품에 커피가 진한 라떼|230045|wake3 focus3 cold2 sleep-2 hang-2|bread3 cake2 choc2|su1 milk|126:est:180|b|decaflatte|milk;에스프레소 2샷 · 우유 120ml;60|거품을 아주 곱고 얇게 내는 게 핵심이에요.
caramel|카라멜마키아토|🍮|캐러멜 마끼아또,마키아토|바닐라와 캐러멜의 달콤함|520045|wake2 relax2 cold2 full-1 sleep-2 hang-2|bread2 cake0|su3 milk|75:est:355|b|decaflatte|milk;에스프레소 1샷 · 우유 240ml · 시럽;62|시럽을 절반만 넣어도 소스 덕분에 충분히 달아요.
mocha|카페모카|🍫|모카커피|초콜릿을 더한 진한 라떼|530045|wake2 cold3 relax2 rain2 full-1 sleep-2 hang-2|bread3 cake1|su3 milk|85:est:355|c|cocoa|milk;에스프레소 1샷 · 코코아 2큰술 · 우유 240ml;65|코코아를 에스프레소에 먼저 풀어야 뭉치지 않아요.
vanilla|바닐라라떼|🥛|바닐라 라떼|바닐라 향이 감싼 부드러운 라떼|420045|wake2 relax2 cold2 rain1 sleep-2 hang-2|bread3 cake1|su3 milk|75:est:355|b|decaflatte|milk;에스프레소 1샷 · 시럽 20ml · 우유 240ml;62|시럽은 뜨거운 샷에 먼저 녹여요.
ein|아인슈페너|☕|비엔나커피,슈페너|찬 크림과 뜨거운 커피의 만남|430045|rain3 relax2 guest2 wake3 sleep-2 hang-2|cake2 choc3 bread1|su2 milk|126:est:200|c|decaf|ein;에스프레소 2샷 · 물 100ml · 크림;80|젓지 말고 크림과 커피를 한 모금에 함께 마셔요.
affo|아포가토|🍨|아포가또|아이스크림에 부은 뜨거운 샷|530045|relax2 guest3 hot2 wake1 sleep-2 hang-1|cake1 choc2 bread2|su3 milk|63:est:120|h|cocoa|dessert;바닐라 아이스크림 1스쿱 · 에스프레소 1샷;80|잔을 얼려 두면 아이스크림이 천천히 녹아요.
condens|연유라떼|🥛|베트남커피,카페쓰어다,돌체라떼|진한 커피와 연유의 묵직한 단맛|530045|wake3 hot2 rain1 full-1 sleep-2 hang-2|bread3 spicy2 tteok1|su3 milk|126:est:250|b|decaflatte|milk;진한 커피 60ml · 연유 2큰술 · 우유 100ml;60|연유를 바닥에 깔고 마시면서 섞어요.
fpress|프렌치프레스|☕|프레스커피|기름기까지 담은 묵직한 맛|231145|wake3 focus2 rain3 guest2 sleep-2 hang-2 full-1|cake2 choc3 bread3||96:mayo:237|b|decaf|brewc;굵게 간 원두 15g · 물 240ml;94;240|천천히 누르고 마지막 한 모금은 남겨요.
moka|모카포트|☕|모카포트커피|집에서 내리는 진한 커피|241145|wake3 rain2 focus2 cold1 sleep-2 hang-2 full-1|bread3 choc3 cake2||100:est:60|b|decaf|brewc;원두 15g · 물 150ml;92;240|뜨거운 물을 넣고 시작하면 탄 맛이 줄어요.
instant|인스턴트 블랙커피|☕|블랙믹스,알커피,스틱커피|간편하고 구수한 커피|131032|wake3 focus2 sleep-2 hang-2 full-1|tteok2 bread2 cake2||60:est:200|b|decaf|powder;커피 가루 2g · 물 200ml;88|찬물 한 숟가락에 먼저 풀면 부드러워요.
risto|리스트레토|☕|리스트레또|짧게 뽑아 달고 진한 샷|341255|wake3 focus2 sleep-2 hang-2 full-1|choc3 cake2 bread1||60:est:20|b|espresso|shot;원두 18g · 추출 20g;93;18|우유 음료에 넣으면 커피 맛이 또렷해요.
dalgona|달고나커피|🍮|휘핑커피|저어 만든 거품과 찬 우유|520044|relax2 guest2 hot2 wake2 sleep-2 hang-2|bread2 cake0|su3 milk|60:est:250|h|cocoa|dessert;커피 가루·설탕·뜨거운 물 2큰술씩 · 우유 200ml;4|거품기로 뿔이 설 때까지 저어요.
decaflatte|디카페인 라떼|🥛|디카페인 카페라떼|카페인 걱정을 던 고소함|220035|relax3 rain3 cold2 sleep0 wake-2|bread3 cake2 choc2|su1 milk|5:est:355|b|rooibos|milk;디카페인 2샷 · 우유 240ml;62|우유를 60℃쯤으로 데우면 설탕 없이도 달아요.
ctonic|커피토닉|🫧|에스프레소 토닉|탄산과 커피의 쌉쌀한 상쾌함|231342|hot3 focus2 wake3 guest2 sleep-2 hang-2|cake2 oily2 choc1|su2 carb|126:est:250|h|tonic|dessert;토닉워터 150ml · 얼음 · 에스프레소 2샷;4|샷을 천천히 부어야 넘치지 않아요.
frappe|커피 프라페|🥤|프라푸치노,커피스무디|얼음과 함께 간 달콤한 커피|520044|hot3 wake2 relax1 full-1 sleep-2 hang-2|bread1 oily1|su3 milk|75:est:350|h|yosmoothie|shake;에스프레소 1샷 · 우유 150ml · 얼음 · 시럽;0|커피를 얼려 갈면 끝까지 진해요.
hazel|헤이즐넛커피|🌰|헤이즐넛향커피|고소한 견과 향의 커피|231053|wake3 relax1 rain3 focus2 sleep-2 hang-2 full-1|cake3 bread3 choc3|al:견과류|96:mayo:237|c|decaf|brewc;원두 15g · 물 240ml;92;180|향이 날아가기 쉬우니 작은 봉지로 사세요.`,
'탄산':`
cider|사이다|🥤|스프라이트,칠성사이다|레몬라임 향의 맑은 단맛|500231|hot3 gym-1 throat-1 full0|oily3 spicy2 meal1|su3 carb|0::355|h|sparkling|can;1캔 (355ml);3|체했을 때 약 대신 드시지는 마세요. 당과 탄산이 부담될 수 있어요.
zero|제로콜라|🥤|다이어트콜라,콜라제로|당을 뺀 짜릿한 콜라|410232|hot3 wake1 sleep-2 throat-2 full-1|oily3 spicy1 meal1|carb|46:est:355|h|sparkling|can;1캔 (355ml);3|콜라보다 더 차갑게 마셔야 뒷맛이 깔끔해요.
tonic|토닉워터|🫧|토닉|쌉쌀한 키니네와 옅은 단맛|330231|hot3 guest2 relax1 throat-1|oily2 cake1|su2 carb|0::300|h|sparkling|can;토닉워터 1병 · 라임;3|라임즙을 짜 넣으면 무알코올 한 잔으로 멋져요.
gale|진저에일|🫚|진저엘|생강 향이 톡 쏘는 탄산|410242|hot2 guest2 full1 relax1 throat-1|oily3 spicy2 meal1|su3 carb|0::300|h|sparkling|can;1캔 (300ml);4|진짜 생강이 든 제품이 향이 훨씬 좋아요.
grapeade|청포도에이드|🍇|청포도 에이드|아삭한 청포도의 산뜻함|510331|hot3 guest3 throat-1|oily2 cake2 spicy1|su3 carb|0::350|h|sparkling|ade;청포도청 3큰술 · 탄산수 200ml;4|청포도를 반으로 잘라 얼려 띄워요.
limemint|라임민트에이드|🍃|논알콜모히토,버진모히토|라임과 민트의 시원함|311451|hot3 guest3 focus1 full1 throat-1|oily3 spicy2 cake1|su2 carb mint|0::350|h|lgrass|ade;라임 1개 · 민트 10장 · 시럽 20ml · 탄산수 200ml;4|민트는 으깨지 말고 가볍게 눌러야 쓰지 않아요.
milkis|우유탄산|🥛|밀키스,암바사|부드럽고 달콤한 하얀 탄산|500123|hot3 relax1 throat-1 full-1|spicy3 oily2|su3 carb milk|0::250|h|yujaade|can;1캔 (250ml);3|매운 떡볶이와 함께 마시면 잘 어울려요.
energy|에너지음료|⚡|핫식스,레드불,몬스터|새콤달콤하고 강한 탄산|510331|wake3 focus1 sleep-2 hang-2 full-1 gym-1|oily1|su3 carb|80:kdca:250|h|sparkling|can;1캔 (250ml);4|커피와 같은 날 겹쳐 드시지 않도록 살펴보세요.
kombucha|콤부차|🫧|콤부차음료|차를 발효한 새콤한 탄산|212442|hot2 focus1 full1 gym1 guest1 relax1|oily3 meal2 cake1|su1 carb ferm|10:est:250|h|maesilade|can;콤부차 250ml;4|발효 과정에서 미량의 알코올이 생길 수 있어요. 직접 만들 때는 위생에 주의하세요.
yujaade|유자에이드|🍋|유자 에이드|탄산에 녹인 유자 향|410451|hot3 guest2 relax1 throat-1|oily3 tteok2 cake1|su3 carb|0::350|h|sparkling|ade;유자청 3큰술 · 탄산수 200ml;4|청을 물에 살짝 풀고 탄산수를 부으면 잘 섞여요.
maesilade|매실에이드|🟢|매실 에이드|새콤한 매실의 청량함|411441|hot3 full1 guest2 throat-1|oily3 spicy2 meal2|su3 carb|0::350|h|maesil|ade;매실청 3큰술 · 탄산수 200ml;4|고기 구이 뒤에 내면 입안이 개운해요.
creamsoda|크림소다|🍨|메론소다,멜론크림소다|탄산 위에 얹은 아이스크림|500143|hot3 guest3 relax2 throat-1 full-1|cake0 bread1|su3 carb milk|0::350|h|grapeade|dessert;멜론시럽 30ml · 탄산수 200ml · 아이스크림 1스쿱;4|얼음을 가득 채워야 아이스크림이 가라앉지 않아요.
peachade|복숭아에이드|🍑|피치에이드|말랑한 복숭아의 단향|510341|hot3 guest3 relax1 throat-1|cake2 oily2 spicy1|su3 carb al:복숭아|0::350|h|grapeade|ade;복숭아청 3큰술 · 탄산수 200ml;4|복숭아 과육을 함께 넣어 떠먹어요.`,
'우유·주스':`
milk|따뜻한 우유|🥛|우유,핫밀크|포근하고 순한 고소함|300025|sleep2 relax3 cold2 rain1|bread3 cake2 choc2 spicy2|su1 milk|0::240|c|oat|warm;우유 240ml;60|꿀을 반 숟가락 넣으면 단맛이 살아나요.
soymilk|두유|🫘|콩음료|콩의 고소하고 든든한 맛|311034|relax1 cold2 gym2 sleep1|bread2 tteok2|su1 al:대두|0::190|b|oat|warm;두유 190ml;65|따뜻하게 데우면 고소함이 진해져요.
oat|귀리음료|🌾|오트밀크,오트음료|곡물의 은은한 단맛|310034|relax2 sleep1 cold1 rain1|bread3 cake2 choc2|su1 al:귀리|0::240|b|soymilk|warm;귀리음료 240ml;60|커피에 넣으면 우유처럼 거품이 잘 나요.
almond|아몬드음료|🌰|아몬드밀크,아몬드우유|가볍고 고소한 견과 음료|210032|relax1 hot1 gym1 sleep1|bread2 cake1 choc2|al:견과류|0::190|b|oat|can;아몬드음료 190ml;5|흔들어 마셔야 가라앉은 고소함까지 즐겨요.
bananamilk|바나나우유|🍌|바나나맛우유|부드럽고 달콤한 추억의 맛|500035|gym2 relax2 hot1 full-1|bread2 spicy3|su3 milk k|0::240|b|soymilk|blend;바나나 1개 · 우유 200ml;0|점박이가 생긴 바나나를 쓰면 설탕이 필요 없어요.
strawb|딸기라떼|🍓|딸기우유|딸기와 우유의 새콤달콤함|500235|guest3 relax2 hot1 full-1|bread2 cake2|su3 milk|0::300|b|almond|blend;딸기 150g · 설탕 1큰술 · 우유 200ml;0|딸기를 설탕에 30분 재우면 향이 진해져요.
goguma|고구마라떼|🍠|고구마 라떼|구운 고구마의 달콤한 든든함|500045|cold3 relax2 rain3 full-1 sleep0|bread1 tteok1|su2 milk k|0::300|c|hobak|warm;구운 고구마 1개 · 우유 200ml;65|고구마와 우유를 먼저 곱게 갈아서 데워요. 찐 것보다 구운 고구마가 달아요.
lassi|라씨|🥛|망고라씨,요거트음료|새콤하고 걸쭉한 인도식 요거트|410334|hot3 relax1 guest1 gym1 full0|spicy3 oily2|su2 milk|0::250|h|coconut|shake;요거트 150g · 물 100ml · 꿀 · 소금 조금;0|소금을 아주 조금 넣으면 맛이 또렷해져요.
yosmoothie|요거트스무디|🍧|플레인요거트스무디,요거트쉐이크|얼음과 함께 간 상큼함|510335|hot3 gym2 guest1 full-1|bread2 spicy2|su3 milk|0::350|h|mango|shake;요거트 150g · 우유 80ml · 얼음 · 꿀;0|얼린 베리를 넣으면 얼음을 줄여도 돼요.
orange|오렌지주스|🍊|오렌지쥬스,착즙주스|햇살 같은 새콤달콤함|410443|hot2 wake1 gym1 guest1 throat-1|bread3 cake1|su3 k|0::240|b|apple|blend;오렌지 3개;0|흰 속껍질을 벗겨야 쓰지 않아요.
apple|사과주스|🍎|사과쥬스|맑고 둥근 사과의 단맛|500232|hot2 relax1 gym1 guest1|bread2 cake2 oily1|su3|0::240|b|orange|blend;사과 2개;0|레몬즙을 조금 넣으면 색이 변하지 않아요.
tomato|토마토주스|🍅|토마토쥬스|감칠맛 도는 짭짤한 산미|211334|hot2 hang1 gym1|bread2 oily2 meal2|k al:토마토|0::240|h|carrot|blend;완숙 토마토 2개 · 소금 조금;0|올리브유 몇 방울을 떨어뜨리면 맛이 둥글어져요.
carrot|당근주스|🥕|당근쥬스|흙내음 없이 달콤한 당근|400133|focus1 hot1 gym1|bread2 meal1|su2 k|0::240|b|apple|blend;당근 2개 · 사과 반 개;0|사과를 섞으면 풋내가 사라져요.
watermelon|수박주스|🍉|수박쥬스,땡모반|시원하게 쏟아지는 여름 단맛|500121|hot3 gym3 guest2 hang1|spicy3 oily2|su2 k|0::350|h|coconut|blend;수박 300g · 얼음;0|소금을 아주 조금 넣으면 더 달게 느껴져요.
coconut|코코넛워터|🥥|코코넛 워터|옅은 단맛과 고소한 끝맛|300022|hot3 gym3 hang2|spicy3 meal1|su1 k|0::300|h|ion|can;코코넛워터 300ml;4|아주 차갑게 마셔야 비린 맛이 없어요.
nokjeup|녹즙|🥬|케일주스,새싹보리즙|진한 잎채소의 풀 맛|131043|wake0 focus1|meal1|vk k|0::120|b|carrot|blend;케일 5장 · 사과 1개;0|사과나 배를 함께 갈면 마시기 편해요.
pomegranate|석류주스|🔴|석류쥬스|새콤하고 떫은 붉은 과즙|413443|guest3 hot2 relax1|cake2 choc2 oily1|su3|0::200|b|omija|can;석류주스 200ml;5|탄산수를 절반 섞으면 산뜻해요.
cranberry|크랜베리주스|🔴|크렌베리주스|날카롭게 새콤한 베리 맛|312532|hot2 guest2|oily2 cake2 choc1|su3 cran|0::240|b|pomegranate|can;크랜베리주스 240ml;4|시판 제품은 당을 넣은 것이 많으니 표시를 확인하세요.
grape|포도주스|🍇|포도쥬스|진하고 깊은 포도의 단맛|512244|guest2 relax1 hot1|bread3 cake1 oily1|su3|0::200|b|apple|can;포도주스 200ml;5|와인잔에 따르면 술 없는 상차림에 어울려요.
lemonwater|레몬수|🍋|레몬물|물에 띄운 산뜻한 레몬|010421|hot3 wake1 gym2 focus2 hang1 relax1|oily3 meal3 cake1||0::300|h|bori|cold;레몬 3조각 · 물 500ml;4;3600|오래 담그면 껍질에서 쓴맛이 나니 1시간 뒤 건져요.
goklatte|곡물라떼|🌾|오곡라떼,곡물 라떼|구수한 곡물과 우유|410045|cold3 relax2 rain2 gym1 sleep1 full-1|bread1 tteok2|su2 milk al:보리+대두|0::300|c|misu|powder;곡물가루 3큰술 · 우유 240ml;65|검은깨를 조금 더하면 고소함이 깊어져요.
mango|망고스무디|🥭|망고주스|진득하고 화려한 열대의 단맛|510245|hot3 guest3 relax1 full-1|spicy3 bread1|su3|0::350|h|watermelon|blend;얼린 망고 200g · 물 100ml;0|냉동 망고를 쓰면 얼음 없이도 걸쭉해요.
ion|이온음료|💧|스포츠음료,포카리스웨트,게토레이|땀 흘린 뒤의 옅은 단맛과 짠맛|300121|gym3 hot3 hang2 focus0|meal1 spicy1|su2|0::500|h|bori|can;이온음료 500ml;8|너무 차갑지 않은 8~10℃가 벌컥 마시기 편해요.`
};
const kv=s=>Object.fromEntries((s||'').split(' ').filter(Boolean).map(x=>{const m=x.match(/^([a-z]+)(-?\d)$/);return [m[1],+m[2]]}));
for(const cat in T)for(const line of T[cat].trim().split('\n')){
  const [id,n,e,q,ln,ta,sit,food,fl,cf,se,alt,br,tip,old]=line.split('|'),[caf,cs,ml]=cf.split(':'),[ty,amt,t,s]=br.split(';');
  const [how,ice]=HOW[ty](amt,+t,+s||0),d={id,n,e,cat,q,line:ln,taste:[...ta].map(Number),sit:kv(sit),food:kv(food),caf:+caf,cs:cs||undefined,ml:+ml,su:0,season:{h:'hot',c:'cold',b:'both'}[se],alt,tip,facts:[],
    brew:{amt,t:ty==='blend'||ty==='shake'?null:+t,s:+s||0,how,ice}};
  for(const f of fl.split(' ').filter(Boolean)){if(f.startsWith('su'))d.su=+f[2];else if(f.startsWith('al:'))d.al=f.slice(3).split('+');else d[f]=1}
  if(d.caf&&d.sit.wake>0)d.facts.push(d.caf>=75?C.WAKE:C.WAKE_LOW);if(old)d.facts.push([old,'t']);if(d.lic)d.facts.push(C.LIC);
  C.D.push(d)}
/* 더한 맛 여섯 가지(세기 0~5): 고소·구수, 청량감, 박하, 우유 부드러움, 꽃·과일향, 알싸함. d.taste 뒤에 차례로 붙인다 */
(()=>{const m=s=>Object.fromEntries(s.split(' ').map(x=>[x.slice(0,-1),+x.slice(-1)])),
 T=[m('bori5 corn4 hyunminokcha4 hojicha5 memil5 hyunmi5 gyeolmyeong4 dunggulle5 yulmu5 misu5 kong5 ueong4 dwaeji4 sungnyung5 goklatte5 soymilk3 oat4 almond4 hazel4 mix3 drip3 americano3 latte3 oolong3 tieguanyin3 longjing3 goguma3'),
  m('sparkling5 cola5 cider5 zero5 milkis3 creamsoda3 kombucha3'),
  m('mint5 spear4 limemint4 balm3'),
  m('milktea5 latte4 cappu4 flat4 decaflatte4 vanilla4 condens4 malchalatte4 bubble4 thaitea4 chai3 caramel3 mocha3 mix3 dalgona4 frappe3 ein3 affo3 goklatte4 goguma4 strawb4 bananamilk4 lassi4 yosmoothie4 milk5 cocoa4 soymilk4 oat3 almond3'),
  m('chamomile5 jasmine5 gukhwa5 lavender5 rose5 elder5 linden4 hibiscus4 rosehip4 verbena3 balm3 lgrass3 bpea3 omija4 yuja5 yujaade5 mogwa4 maesil3 maesilade3 baesuk3 daechu3 lemonginger4 lemonade4 gfade4 lemontea4 peachtea5 peachade5 grapeade4 earlgrey4 darjeeling3 dongfang4 tieguanyin4 baekcha3 kombucha3 orange5 apple5 grape5 pomegranate4 cranberry4 mango5 watermelon4 strawb4 bananamilk3 lemonwater3'),
  m('ginger5 sujeong5 sgdaechu5 gyepi5 chai5 gale4 lemonginger4 ssanghwa3 jehotang3 baesuk3')];
 for(const d of C.D)if(d.taste.length===6)d.taste.push(...T.map((t,i)=>t[d.id]||(i===1&&d.carb?4:0)))})();
/* 컨디션 점수(-2~3). 위 자료의 sit 가운데 숙취·불면(sleep)·운동 후는 그대로 쓰고 나머지 옛 컨디션은 여기서 버린다.
 * 새 컨디션은 아래 목록으로 정한다. 맛·온도·카페인·탄산으로 고른 일반적인 어울림이며 효과를 뜻하지 않는다 */
(()=>{const L={
 flu:{3:'yuja lemonginger mogwa ginger sgdaechu baesuk honey doraji',2:'daechu gyepi chamomile linden sungnyung gukhwa mint',1:'bori ssuk hyunmi balm rooibos echi gamnip hobak milk'},
 indig:{3:'maesil mint sungnyung',2:'fennel lgrass spear ginger chamomile bori hyunmi verbena',1:'balm memil sikhye ueong gyepi sgdaechu linden dunggulle lemonginger'},
 drain:{3:'daechu sgdaechu misu goklatte omija',2:'honey ginger soymilk milk oat bananamilk ssanghwa insam hongsam yulmu sikhye kong hobak goguma ion orange coconut',1:'yuja lemonginger sungnyung cocoa gugija almond tomato lemonwater'},
 period:{3:'ginger daechu sgdaechu rooibos chamomile',2:'gyepi linden balm lavender hobak yuja lemonginger milk cocoa goklatte goguma ssuk honey kong',1:'bori memil hyunmi sungnyung dunggulle verbena rose decafblack decaflatte'},
 noap:{3:'omija maesil yuja orange lemonwater',2:'hibiscus rosehip lemonginger mogwa lassi tomato apple grape yosmoothie maesilade yujaade misu mango kombucha lemonade pomegranate watermelon jehotang',1:'sikhye cranberry gfade strawb limemint grapeade peachade lgrass mint sungnyung hobak'},
 stress:{3:'chamomile lavender balm rooibos verbena rose linden',2:'baekcha jasmine mint hojicha decafblack decafgreen decaf decaflatte gukhwa yeonip memil daechu milk dunggulle hwangcha hyunmi cocoa lgrass bpea elder',1:'spear bori corn yuja omija kong oat hobak boicha sgdaechu'},
 down:{3:'yuja rose cocoa jasmine verbena',2:'earlgrey balm lemonade orange hibiscus elder milktea dongfang darjeeling latte ein strawb goguma lemonginger yujaade omija bpea decaflatte lgrass mango chai',1:'daechu hongcha drip cappu vanilla mocha grapeade limemint rosemary mint baekcha tieguanyin peachtea milk'},
 joy:{3:'lemonade grapeade limemint peachade creamsoda strawb mango bubble',2:'yujaade gfade maesilade tonic gale cider sparkling kombucha affo ein dalgona frappe elder hibiscus bpea omija pomegranate watermelon milkis cranberry grape yosmoothie peachtea rose',1:'cola zero earlgrey jasmine lassi orange apple ctonic caramel sujeong jehotang cocoa'},
 tired:{3:'americano drip latte malcha omija daechu',2:'flat coldbrew hongcha earlgrey nokcha sencha assam ceylon malchalatte cappu orange lemonwater yuja honey misu mint rosemary ginger lemonginger milk goklatte ion',1:'mix espresso moka fpress milktea chai oolong hibiscus sgdaechu rooibos soymilk bananamilk rosehip'},
 comfort:{3:'cocoa milktea goguma daechu milk goklatte chai',2:'rooibos chamomile latte cappu vanilla ein hojicha hobak yuja caramel mocha malchalatte oat decaflatte honey sgdaechu linden bananamilk condens',1:'mix yulmu sikhye soymilk earlgrey hongcha sungnyung bubble thaitea strawb affo rose lavender ginger'}
 },ids=new Set(C.D.map(d=>d.id));
 for(const k in L)for(const v in L[k])for(const id of L[k][v].split(' '))if(!ids.has(id))throw Error('컨디션 자료에 없는 음료: '+id);
 const cold=d=>d.season==='hot'||d.carb,
  LOW={flu:d=>d.carb?-2:d.caf>=40||cold(d)?-1:0,indig:d=>d.cat==='커피'&&d.caf>=40||d.id==='energy'?-2:d.carb||d.caf>=40||d.milk||d.taste[3]>=4&&d.id!=='maesil'?-1:0,drain:d=>d.id==='energy'?-2:d.caf>=75?-1:0,
   period:d=>d.caf>=75?-2:d.caf>=40||cold(d)?-1:0,noap:d=>d.caf>=60?-1:0,stress:d=>d.id==='energy'?-2:d.caf>=75?-1:0};
 for(const d of C.D){const o=d.sit,n={};for(const k of ['hang','sleep','gym'])if(o[k])n[k]=o[k];
  for(const k in L){const hit=[3,2,1].find(v=>L[k][v].split(' ').includes(d.id)),v=hit||(LOW[k]?LOW[k](d):0);if(v)n[k]=v}d.sit=n}})();
if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
