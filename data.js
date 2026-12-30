// Read from Educian on 30 December 2026. Children appear by registration number and class only.
// Not in Educian, so not here: van types, seats, pickup times, distances, fuel, servicing, insurance and GPS.
(function (root) {
  const E = root.Engine || require('./engine.js');
  const READ = '30 December 2026';
  // Fuel prices: vahanx.in for Srinagar, 23 December 2026. vanFuel is the school's own approximate figure.
  const DEFAULTS = { petrol: 108.43, diesel: 96.42, days: 25, arrive: 9 * 60 + 50, maxRide: 60, maxShift: 15, fill: 100, minOverlap: 0, minSave: 300, vanFuel: 16000, kmpl: 9.5 };
  // Km per litre came from the school. Seats and fuel type are assumptions to correct on the Vans page.
  const T = { Eeco: { kmpl: 11, seats: 7, fuel: 'petrol' }, Magic: { kmpl: 9, seats: 10, fuel: 'diesel' }, Winger: { kmpl: 8, seats: 17, fuel: 'diesel' }, Omni: { kmpl: 10, seats: 8, fuel: 'petrol' } };
  // route | plate | driver | licence expiry read so far | children on Educian's van list, leavers included | stop reg:class | stop fee
  const RAW = `Khonmoh|JK01BD 4372|Farooq Ahmad|2037-05-26|25|Athwajan 514:KG 2-B;Khonmoh 037:Grade 4;Lasjan 525:Play Group 1;Padshahi Bagh 248:Grade 2-B,252:KG 2-A,302:KG 1-C,369:KG 2-B,410:KG 1-B,435:KG 2-B,444:KG 2-B,492:KG 2-A,506:Nursery 2,556:Nursery 3,567:Nursery 3,604:Nursery 2;Pandrethan 501:KG 1-A;Pantha Chowk 177:KG 2-B;Sempora 505:Nursery 3|Athwajan 3000,Khonmoh 4000,Lasjan 2500,Padshahi Bagh 2500,Pandrethan 4000,Pantha Chowk 3000,Sempora 3500
Nowgam|JK01S 0874|Arafat Sheikh|2035-04-30|18|Chattergam 046:Grade 2-A;Natipora 288:KG 2-B,365:Grade 1-B,391:KG 1-B,461:KG 1-A,494:KG 2-A,545:KG 1-C,552:KG 1-C,635:KG 1-A;Nowgam 296:Grade 2-B,356:Grade 1-B,424:KG 1-B,425:KG 1-B,431:KG 2-B,490:KG 2-A,623:KG 1-B,624:Nursery 2|Chattergam 4000,Natipora 2500,Nowgam 3000
Rawalpora|JK01BB 8185|Rouf Bashir||17|Baghat 379:Grade 2-B,380:Grade 4;Hyderpora 127:Grade 2-B,401:KG 2-B,569:Nursery 1;Kanipora 622:KG 1-B;Rambagh 227:Grade 1-B,574:Nursery 3;Rawalpora 487:Grade 1-A,491:KG 2-A,500:KG 1-A,553:Nursery 3,620:Nursery 2;Sanat Nagar 078:Grade 3,382:Grade 1-A,433:Grade 2-B|Baghat 2500,Hyderpora 3000,Kanipora 2500,Rambagh 2500,Rawalpora 2500,Sanat Nagar 3000
Kralapora|JK01BB 8179|Ishfaq Khaliq||15|Bagh-i-Mehtab 455:KG 1-B;Baghat Barzulla 647:Grade 3;Chanapora 373:KG 2-A,389:Grade 1-B,419:KG 2-B,450:KG 1-C;Gulshan Nagar 228:KG 2-B;Kralpora 193:Grade 1-A,217:Grade 2-B,322:KG 2-B,523:Grade 2-A,528:Nursery 2,587:Nursery 3;Mochwa 254:Grade 2-A;Wathoora 641:KG 1-A|Bagh-i-Mehtab 3000,Baghat Barzulla 3000,Chanapora 2700,Gulshan Nagar 3000,Kralpora 3500,Mochwa 3000,Wathoora 4500
Bemina|JK01BA 5320|Syed Mukhtiyar||14|Bemina 013:Grade 3,194:Grade 3,195:Grade 2-A,357:Grade 2-A,517:Grade 1-B,518:LRC,522:KG 1-B,646:Nursery 1,634:KG 1-B,653:KG 1-B;Hamdania Colony 045:Grade 3,161:Grade 1-B;Noorbagh 381:Grade 1-B,499:KG 1-A|Bemina 3000,Hamdania Colony 3500,Noorbagh 3500
Alochi Bagh|JK01BD 4346|Mohammad Shafi Beigh||14|Alochi Bagh 198:Grade 3,359:KG 2-B,383:KG 2-B,396:KG 2-A;Batamaloo 237:Grade 1-A,418:LRC,441:KG 1-A,507:LRC,580:KG 1-B;Gogji Bagh 209:Grade 1-A,644:Nursery 1;Rajbagh Bund 459:KG 1-B;Solina 565:Nursery 1;Tulsi Bagh 570:KG 1-C|Alochi Bagh 2500,Batamaloo 3000,Gogji Bagh 2500,Rajbagh Bund 2500,Solina 2500,Tulsi Bagh 2500
Dalgate|JK01BD 4396|Muzamil Reyaz Sheikh||15|Barbarshah 091:Grade 2-A,129:Grade 4;Dalgate 004:Grade 3,003:Grade 4,265:Grade 2-A,403:Grade 3;Rajbagh 276:Grade 2-B,354:KG 2-B,478:KG 1-C,515:Nursery 3,516:KG 1-A;Sonwar 384:KG 2-A,412:KG 2-A,472:Nursery 1|Barbarshah 2500,Dalgate 2500,Rajbagh 2500,Sonwar 3000
Mehjoor Nagar|JK01AB 4585|Muhammad Shafi Kachroo||12|Natipora 070:Grade 3,015:Grade 3,128:Grade 2-A,298:Grade 1-B,310:Grade 2-B,319:Grade 1-A,512:LRC,561:KG 1-C,562:KG 1-B,619:Nursery 2;Nowgam 486:Grade 2-B;Padshahi Bagh 206:Grade 3|Natipora 2500,Nowgam 3000,Padshahi Bagh 2500
Hawal|JK01BA 5314|Feroz Ahmad Bhat|2026-06-30|13|Aalikadal 429:KG 1-C;Eidgah 627:Nursery 1;Habba Kadal 399:KG 1-C,404:Grade 1-A;Hawal 141:KG 2-B,192:Grade 1-B,430:Grade 1-A;Karan Nagar 485:Grade 3;Lalbazar 445:KG 1-A;Magarmal Bagh 464:LRC;Nowshera 474:KG 1-B|Aalikadal 3000,Eidgah 3500,Habba Kadal 2500,Hawal 3500,Karan Nagar 3000,Lalbazar 4000,Magarmal Bagh 2500,Nowshera 4000
Natipora|JK01T 5458|Mohammad Shafi||8|Chanapora 184:Grade 4,225:Grade 3,231:Grade 1-B,366:Grade 1-A,407:KG 1-B,575:Nursery 3,594:KG 1-B;Natipora 650:Nursery 2|Chanapora 2500,Natipora 2500
Eidgah|JK01AD 8239|Fardeen Farooq|2045-07-30|13|Balgarden 611:Play Group 1;Bemina 543:Play Group 1;Eidgah 606:Play Group 1;Karan Nagar 651:Play Group 1,655:LRC;Lalbazar 557:LRC|Balgarden 3000,Bemina 3000,Eidgah 3500,Karan Nagar 3000,Lalbazar 4000
Khanyar|JK01AF 1362|Mohammad Yousuf Panzoo||20|Batwara 612:Play Group 1;Dalgate 416:LRC,590:Play Group 1;Khanyar 659:LRC;Shivpora 616:LRC;Sonwar 432:KG 1-C|Batwara 3300,Dalgate 2500,Khanyar 3000,Shivpora 3200,Sonwar 3000
Jawahar Nagar|JK01S 0871|Arshid Ahmad Bhat|2031-08-23|5|Jawahar Nagar 249:KG 2-A,314:Grade 1-A,321:Grade 1-A,645:KG 1-C|Jawahar Nagar 2500
Hyderpora|JK04D 6272|Hilal Ahmad Mir||10|Hyderpora 524:LRC;Peerbagh 387:KG 1-A;Rambagh 615:Play Group 1;Rawalpora 453:LRC|Hyderpora 3000,Peerbagh 3500,Rambagh 2500,Rawalpora 3500
Chanapora|JK01AB 2895|Riyaz Ahmad Parah||11|Mochwa 480:Play Group 3;Natipora 378:Play Group 3,588:Play Group 1|Mochwa 3000,Natipora 2500
Rainawari|JK01AA 0565|Mohammad Hazik Khan||2|Rainawari 278:KG 2-A,467:LRC|Rainawari 4000`;
  const students = [], routes = [], vans = [];
  RAW.split('\n').forEach(l => { const [id, plate, driver, lic, listed, stops, fees] = l.split('|'), fee = {};
    fees.split(',').forEach(f => { const m = f.match(/^(.*) (\d+)$/); fee[m[1]] = +m[2]; });
    const st = stops.split(';').map(s => { const m = s.match(/^(.*?) (\d{3}:.*)$/), n = m[1]; return { n, g: m[2].split(',').map(x => { const [r, cls] = x.split(':'), sid = 'AHS-' + r; students.push({ id: sid, cls, stop: n, fee: fee[n] }); return sid; }) }; });
    routes.push({ id, stops: st }); vans.push({ route: id, plate, driver, licence: lic ? new Date(lic + 'T00:00') : null, listed: +listed }); });
  const spare = [['JK01AW 5242', 'Nasir Ahmad', '2026-04-21'], ['JK01R 7928'], ['JK01AF 6706'], ['JK01AF 6547'], ['JK01Q 0989']].map(([plate, driver, l]) => ({ plate, driver: driver || '', licence: l ? new Date(l + 'T00:00') : null, listed: 0 }));
  const D = { READ, DEFAULTS, T, routes, students, vans, spare };
  if (typeof module !== 'undefined') module.exports = D; else root.Data = D;
})(this);
