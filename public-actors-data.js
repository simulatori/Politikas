/* Public names and documented affiliations; credibility, specialties and recruitment are simulation parameters, not real endorsements. Sources checked 2026-12-01. */
const EXTRA_CIVIC_ROWS=[
 [
  "Ehat Miftaraj",
  "Ekspert i drejtësisë",
  "Drejtësi",
  88,
  "Analizë e sundimit të ligjit dhe llogaridhënies institucionale.",
  "https://kli-ks.org/profile/"
 ],
 [
  "Gzim Shala",
  "Hulumtues juridik",
  "Drejtësi",
  86,
  "Hulumtim i politikave ligjore dhe monitorim i drejtësisë.",
  "https://kli-ks.org/profile/"
 ],
 [
  "Betim Musliu",
  "Hulumtues anti-korrupsion",
  "Drejtësi",
  87,
  "Monitorim publik i institucioneve dhe luftës kundër korrupsionit.",
  "https://kli-ks.org/profile/"
 ],
 [
  "Arrita Rezniqi",
  "Eksperte ligjore",
  "Drejtësi",
  83,
  "Profil i shoqërisë civile në hulumtim dhe analizë juridike.",
  "https://kli-ks.org/profile/"
 ],
 [
  "Eranda Zekaj",
  "Hulumtuese juridike",
  "Drejtësi",
  84,
  "Analizë e zbatimit të reformave dhe e qasjes në drejtësi.",
  "https://kli-ks.org/profile/"
 ],
 [
  "Xheladin Bytyçi",
  "Ekspert i shoqërisë civile",
  "Drejtësi",
  81,
  "Përvojë e dokumentuar në ekipin e Institutit të Kosovës për Drejtësi.",
  "https://kli-ks.org/profile/"
 ],
 [
  "Fjolla Qorri",
  "Zhvillim programesh mjedisore",
  "Ekonomi",
  84,
  "Lidh programe zhvillimore me tranzicionin e gjelbër.",
  "https://balkangreenfoundation.org/about"
 ],
 [
  "Fiona Bakija",
  "Hulumtuese mjedisore",
  "Ekonomi",
  83,
  "Koordinim projektesh dhe hulumtim mbi politikat e gjelbra.",
  "https://balkangreenfoundation.org/about"
 ],
 [
  "Elita Ferati",
  "Koordinatore projektesh",
  "Mobilizim",
  82,
  "Organizim i zbatimit të programeve të shoqërisë civile.",
  "https://balkangreenfoundation.org/about"
 ],
 [
  "Lis Belegu",
  "Koordinator projektesh",
  "Mobilizim",
  81,
  "Koordinim i partnerëve dhe aktiviteteve të projekteve.",
  "https://balkangreenfoundation.org/about"
 ],
 [
  "Olt Topalli",
  "Komunikim publik",
  "Media",
  82,
  "Komunikim i programeve mjedisore me publikun.",
  "https://balkangreenfoundation.org/about"
 ],
 [
  "Alban Bytyci",
  "Zhvillues teknologjik",
  "Ekonomi",
  82,
  "Zgjidhje softuerike dhe teknike për programe të zhvillimit.",
  "https://balkangreenfoundation.org/about"
 ]
];
const EXTRA_STUDENT_ROWS=[
 [
  "Murat Berisha",
  "Përfaqësim studentor · Inxhinieri Mekanike, UP",
  "Mobilizim",
  76,
  "Përvojë e dokumentuar në kryesimin e këshillit studentor.",
  "https://fim.uni-pr.edu/page.aspx?id=1%2C99"
 ],
 [
  "Anesa Hyseni",
  "Përfaqësim studentor · UP",
  "Mobilizim",
  77,
  "Përfaqësim i nevojave akademike dhe organizimit studentor.",
  "https://fim.uni-pr.edu/page.aspx?id=1%2C99"
 ],
 [
  "Drit Krasniqi",
  "Përfaqësim studentor · UP",
  "Mobilizim",
  75,
  "Pjesëmarrje në drejtimin e këshillit studentor të fakultetit.",
  "https://fim.uni-pr.edu/page.aspx?id=1%2C99"
 ],
 [
  "Jon Tahiri",
  "Organizim studentor · UP",
  "Mobilizim",
  76,
  "Përvojë në sekretariatin dhe koordinimin e këshillit studentor.",
  "https://fim.uni-pr.edu/page.aspx?id=1%2C99"
 ],
 [
  "Dielli Hoxhaj",
  "Përfaqësim akademik · UP",
  "Mobilizim",
  76,
  "Pjesëmarrje studentore në këshillin e fakultetit dhe çështje studimore.",
  "https://fim.uni-pr.edu/page.aspx?id=1%2C99"
 ],
 [
  "Riad Bislimaj",
  "Përfaqësim studentor · Universiteti i Prizrenit",
  "Mobilizim",
  79,
  "Përvojë e publikuar në Parlamentin Studentor të Prizrenit.",
  "https://uni-prizren.com/en/student-parliament/"
 ],
 [
  "Aurela Rexhëbeçaj",
  "Përfaqësim studentor · Ekonomik, Prizren",
  "Ekonomi",
  79,
  "Përfaqësim i studentëve të ekonomisë dhe pjesëmarrje në senat.",
  "https://uni-prizren.com/en/student-parliament/"
 ],
 [
  "Blenda Çoçaj",
  "Përfaqësim studentor · Juridik, Prizren",
  "Drejtësi",
  78,
  "Përfaqësim i kërkesave të studentëve të Fakultetit Juridik.",
  "https://uni-prizren.com/en/student-parliament/"
 ],
 [
  "Altin Vezaj",
  "Përfaqësim studentor · Shkenca Kompjuterike, Prizren",
  "Ekonomi",
  78,
  "Përfaqësim studentor në fushën e shkencave kompjuterike.",
  "https://uni-prizren.com/en/student-parliament/"
 ],
 [
  "Anila Trupaj",
  "Përfaqësim studentor · Mjedis, Prizren",
  "Mobilizim",
  78,
  "Përfaqësim i studentëve të shkencave të jetës dhe mjedisit.",
  "https://uni-prizren.com/en/student-parliament/"
 ]
];
function expandedActor(row,group){return Object.freeze({id:'public-'+personIdentity(row[0]).replace(/ /g,'-'),name:row[0],emri:row[0],role:row[1],roli:row[1],profesioni:row[1],specializimi:row[2],besueshmeria:row[3],description:row[4],pershkrimi:row[4],source:row[5],group,filter:row[2]==='Drejtësi'?'LAW':row[2]==='Ekonomi'?'ECONOMY':row[2]==='Media'?'MEDIA':'CIVIC',kategoria_politike:'Shoqëri Civile',stat_buxheti:1000000,stat_skandali:-15});}
const EXTRA_CIVIC_PROFILES=EXTRA_CIVIC_ROWS.map(r=>expandedActor(r,'CIVIC'));
const EXTRA_STUDENT_PROFILES=EXTRA_STUDENT_ROWS.map(r=>expandedActor(r,'STUDENT'));
validateUniquePeople(PERSONNEL_PROFILES.concat(EXTRA_CIVIC_PROFILES,EXTRA_STUDENT_PROFILES));
PERSONNEL_PROFILES.push(...EXTRA_CIVIC_PROFILES);
