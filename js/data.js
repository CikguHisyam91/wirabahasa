/* ================== DATA SOALAN & PERMAINAN MINI (Rujukan tatabahasa DBP) ================== */
const P={
 r1:{t:"Ke Pasar",x:"Pada hari Ahad, Amin pergi ke pasar bersama ayah. Mereka membeli ikan, sayur dan buah tembikai. Amin membantu ayah membawa bakul yang berat."},
 r2:{t:"Nenek di Tepi Jalan",x:"Siti melihat seorang nenek ingin melintas jalan. Siti segera memimpin tangan nenek itu ke seberang jalan dengan berhati-hati. Nenek itu mengucapkan terima kasih kepada Siti."},
 r3:{t:"Kucing Comel",x:"Adik mempunyai seekor kucing bernama Tompok. Bulu Tompok berwarna putih dan hitam. Setiap pagi, adik memberi Tompok makan dan minum."},
 t1:{t:"Hutan Kita",x:"Hutan hujan tropika di Malaysia merupakan antara hutan tertua di dunia. Hutan ini menjadi habitat kepada pelbagai flora dan fauna seperti harimau Malaya dan bunga rafflesia. Namun, kegiatan pembalakan haram telah mengancam kelestarian hutan. Oleh itu, kita perlu bersama-sama memelihara hutan demi generasi akan datang."},
 t2:{t:"Gotong-royong",x:"Pada cuti sekolah, Farid menyertai gotong-royong membersihkan kawasan taman perumahan. Penduduk mengutip sampah, memotong rumput dan mengecat pagar. Selepas itu, mereka menjamu selera bersama-sama. Ketua kampung memuji semangat kerjasama penduduk."},
 t3:{t:"Pertandingan Pidato",x:"Aisyah dipilih mewakili sekolah dalam Pertandingan Pidato Bahasa Melayu peringkat daerah. Dia berlatih setiap hari dengan bimbingan Cikgu Rahman. Walaupun berasa gemuruh, Aisyah tetap tenang di pentas dan berjaya meraih tempat pertama."}
};
const QR=[
 {t:"Ejaan",q:"Pilih ejaan yang betul.",o:["sekolah","sekola","skolah","sekulah"]},
 {t:"Kata Nama",q:"Antara berikut, yang manakah kata nama?",o:["meja","lari","cantik","dan"]},
 {t:"Kata Kerja",q:"Antara berikut, yang manakah kata kerja?",o:["makan","merah","kerusi","besar"]},
 {t:"Penjodoh Bilangan",q:"Ali membeli dua ___ pensel.",o:["batang","ekor","orang","helai"]},
 {t:"Penjodoh Bilangan",q:"Pak Abu memelihara tiga ___ lembu.",o:["ekor","buah","biji","orang"]},
 {t:"Penjodoh Bilangan",q:"Ibu membeli sebiji ___.",o:["tembikai","ikan","kereta","baju"]},
 {t:"Antonim",q:"Lawan bagi perkataan 'tinggi' ialah",o:["rendah","besar","panjang","jauh"]},
 {t:"Antonim",q:"Lawan bagi perkataan 'siang' ialah",o:["malam","pagi","petang","awal"]},
 {t:"Sinonim",q:"Maksud yang sama dengan 'gembira' ialah",o:["suka","sedih","marah","takut"]},
 {t:"Kata Hubung",q:"Adik ___ abang pergi ke kedai.",o:["dan","di","ke","oleh"]},
 {t:"Kata Sendi",q:"Ibu sedang memasak ___ dapur.",o:["di","ke","dari","kepada"]},
 {t:"Kata Sendi",q:"Kami pergi ___ perpustakaan.",o:["ke","di","oleh","dengan"]},
 {t:"Huruf Besar",q:"Pilih ayat yang betul.",o:["Ali tinggal di Taiping.","ali tinggal di taiping.","Ali tinggal di taiping.","ali Tinggal di Taiping."]},
 {t:"Kata Ganti Nama",q:"Perkataan 'saya', 'kamu' dan 'dia' ialah kata ___.",o:["ganti nama","kerja","sifat","hubung"]},
 {t:"Kata Adjektif",q:"Antara berikut, yang manakah kata adjektif?",o:["cantik","berlari","buku","ke"]},
 {t:"Ejaan",q:"Pilih ejaan yang betul.",o:["kerusi","krusi","kerosi","kerusy"]},
 {t:"Tanda Baca",q:"Ayat tanya perlu diakhiri dengan tanda",o:["?",".","!",","]},
 {t:"Kefahaman",p:"r1",q:"Bilakah Amin pergi ke pasar?",o:["Hari Ahad","Hari Isnin","Hari Sabtu","Hari Jumaat"]},
 {t:"Kefahaman",p:"r1",q:"Apakah buah yang dibeli oleh mereka?",o:["Tembikai","Durian","Pisang","Epal"]},
 {t:"Kefahaman",p:"r1",q:"Apakah sikap baik Amin?",o:["Suka membantu","Malas","Sombong","Nakal"]},
 {t:"Kefahaman",p:"r2",q:"Apakah yang ingin dilakukan oleh nenek itu?",o:["Melintas jalan","Membeli barang","Menaiki bas","Mencari cucu"]},
 {t:"Kefahaman",p:"r2",q:"Nilai murni yang ditunjukkan oleh Siti ialah",o:["baik hati","pemalas","boros","cuai"]},
 {t:"Kefahaman",p:"r3",q:"Apakah nama kucing adik?",o:["Tompok","Comel","Putih","Oyen"]},
 {t:"Kefahaman",p:"r3",q:"Apakah warna bulu kucing itu?",o:["Putih dan hitam","Kuning","Kelabu","Coklat"]},
 {t:"Situasi",q:"Kamu terlanggar kawan sehingga bukunya jatuh. Apakah yang patut kamu katakan?",o:["Maafkan saya.","Padan muka.","Pergi sana!","Bukan salah saya."]},
 {t:"Situasi",q:"Cikgu memberikan kamu hadiah. Apakah yang patut kamu ucapkan?",o:["Terima kasih, cikgu.","Itu sahaja?","Saya tidak mahu.","Bagi lagi."]},
 {t:"Situasi",q:"Kamu ternampak sampah di dalam kelas. Apakah tindakan kamu?",o:["Kutip dan buang ke dalam tong sampah","Biarkan sahaja","Tendang ke bawah meja","Salahkan kawan"]}
];
const QT=[
 {t:"Imbuhan",q:"Kakak sedang ___ baju sekolah adik.",o:["menjahit","jahitan","berjahit","dijahit"]},
 {t:"Kata Majmuk",q:"Pilih ejaan kata majmuk yang betul.",o:["kapal terbang","kapalterbang","kapal-terbang","kapalTerbang"]},
 {t:"Kata Majmuk",q:"Pilih ejaan kata majmuk mantap yang betul.",o:["kerjasama","kerja sama-sama","kerja-sama","ker jasama"]},
 {t:"Kata Ganda",q:"Perkataan 'kanak-kanak' ialah kata ganda ___.",o:["penuh","separa","berentak","berima"]},
 {t:"Peribahasa",q:"Maksud peribahasa 'bagai aur dengan tebing' ialah",o:["saling membantu","bermusuhan","sombong","malas"]},
 {t:"Simpulan Bahasa",q:"Maksud simpulan bahasa 'ringan tulang' ialah",o:["rajin","malas","kurus","lemah"]},
 {t:"Simpulan Bahasa",q:"Maksud simpulan bahasa 'buah tangan' ialah",o:["hadiah atau oleh-oleh","tangan yang sakit","buah yang dipetik","kerja tangan"]},
 {t:"Simpulan Bahasa",q:"Maksud simpulan bahasa 'kaki bangku' ialah",o:["tidak pandai bermain bola","kaki yang patah","tukang kayu","suka duduk"]},
 {t:"Kata Sendi",q:"Surat itu dihantar ___ guru besar.",o:["kepada","ke","pada","dari"]},
 {t:"Kata Sendi",q:"Pak cik saya baru tiba ___ Ipoh.",o:["dari","daripada","kepada","oleh"]},
 {t:"Kata Sendi",q:"Cincin itu diperbuat ___ emas.",o:["daripada","dari","kepada","ke"]},
 {t:"Jenis Ayat",q:"'Buku itu dibaca oleh Ali.' Ayat ini ialah ayat",o:["pasif","aktif","perintah","tanya"]},
 {t:"Penjodoh Bilangan",q:"Ayah menghantar se___ surat kepada datuk.",o:["pucuk","helai","keping","buah"]},
 {t:"Penjodoh Bilangan",q:"Ibu membeli se___ payung baharu.",o:["kaki","batang","helai","buah"]},
 {t:"Ejaan",q:"Pilih ejaan yang betul mengikut DBP.",o:["aktiviti","aktivity","aktifiti","activiti"]},
 {t:"Ejaan",q:"Pilih ejaan yang betul mengikut DBP.",o:["kualiti","kwaliti","qualiti","kualitti"]},
 {t:"Ejaan",q:"Pilih ejaan yang betul mengikut DBP.",o:["teksi","taksi","tecksi","texsi"]},
 {t:"Kata Adjektif",q:"Antara berikut, yang manakah kata adjektif?",o:["pantas","berlari","pantai","dengan"]},
 {t:"Kata Hubung",q:"Dia tetap ke sekolah ___ hujan turun dengan lebat.",o:["walaupun","kerana","supaya","lalu"]},
 {t:"Imbuhan",q:"Rumah itu ___ oleh penduduk kampung.",o:["dibina","membina","binaan","berbina"]},
 {t:"Kefahaman",p:"t1",q:"Antara haiwan yang disebut dalam petikan ialah",o:["harimau Malaya","gajah Afrika","beruang kutub","singa"]},
 {t:"Kefahaman",p:"t1",q:"Apakah yang mengancam kelestarian hutan?",o:["Pembalakan haram","Hujan lebat","Burung","Pelancong"]},
 {t:"Kefahaman",p:"t1",q:"Maksud perkataan 'habitat' dalam petikan ialah",o:["tempat tinggal","makanan","musuh","warna"]},
 {t:"Kefahaman",p:"t1",q:"Mengapakah kita perlu memelihara hutan?",o:["Demi generasi akan datang","Untuk dijual","Supaya panas","Untuk bermain"]},
 {t:"Kefahaman",p:"t2",q:"Bilakah gotong-royong itu diadakan?",o:["Pada cuti sekolah","Pada waktu malam","Pada hari raya","Semasa peperiksaan"]},
 {t:"Kefahaman",p:"t2",q:"Siapakah yang memuji semangat penduduk?",o:["Ketua kampung","Farid","Guru besar","Polis"]},
 {t:"Kefahaman",p:"t2",q:"Nilai utama dalam petikan ialah",o:["kerjasama","kedekut","sombong","pemalas"]},
 {t:"Kefahaman",p:"t3",q:"Siapakah yang membimbing Aisyah?",o:["Cikgu Rahman","Ibunya","Guru besar","Rakannya"]},
 {t:"Kefahaman",p:"t3",q:"Maksud 'gemuruh' dalam petikan ialah",o:["berasa takut dan gementar","berasa lapar","berasa marah","berasa mengantuk"]},
 {t:"Kefahaman",p:"t3",q:"Apakah pengajaran daripada petikan?",o:["Usaha tangga kejayaan","Jangan berlatih","Mudah berputus asa","Suka menunjuk-nunjuk"]},
 {t:"Situasi",q:"Rakan sekelas kamu sering diejek kerana bertubuh kecil. Apakah tindakan terbaik kamu?",o:["Menegur pengejek dan memaklumkan guru","Ikut mengejek","Ketawa sahaja","Merakam video"]},
 {t:"Situasi",q:"Kamu terjumpa dompet berisi wang di kantin. Apakah yang patut kamu lakukan?",o:["Serahkan kepada guru atau pejabat","Ambil wangnya","Buang dompet itu","Simpan untuk diri sendiri"]},
 {t:"Situasi",q:"Kamu ingin meminjam buku daripada rakan. Ayat manakah yang paling sopan?",o:["Bolehkah saya meminjam buku awak?","Bagi buku awak!","Pinjam, cepat!","Saya ambil buku ini."]}
];
/* Minigame ejaan: klu ikon */
const ER=[["🐱","KUCING"],["🏠","RUMAH"],["🍌","PISANG"],["📚","BUKU"],["🐟","IKAN"],["⚽","BOLA"],["🌸","BUNGA"],["🚗","KERETA"],["🐦","BURUNG"],["🍎","EPAL"],["🌙","BULAN"],["⭐","BINTANG"]];
const ET=[["🐘","GAJAH"],["✈️","PESAWAT"],["🏥","HOSPITAL"],["🧭","KOMPAS"],["📰","AKHBAR"],["🚲","BASIKAL"],["🎻","BIOLA"],["🔭","TELESKOP"],["🌧️","HUJAN"],["🦒","ZIRAFAH"],["🌋","GUNUNG"],["🧪","MAKMAL"]];
/* Minigame peribahasa */
const PB=[
 {s:"Bagai aur dengan ___",a:"tebing",o:["tebing","sungai","batu","pokok"],e:"🎋⛰️",m:"Saling membantu antara satu sama lain."},
 {s:"Seperti ___ dengan kuku",a:"isi",o:["isi","kulit","jari","tulang"],e:"💅🤝",m:"Hubungan yang sangat rapat."},
 {s:"Bagai ___ di bawah tempurung",a:"katak",o:["katak","ular","ikan","semut"],e:"🐸🥥",m:"Berpengetahuan sempit."},
 {s:"Bagai ___ dengan air",a:"minyak",o:["minyak","susu","gula","garam"],e:"🛢️💧",m:"Tidak boleh bersatu."},
 {s:"Sediakan ___ sebelum hujan",a:"payung",o:["payung","baju","kasut","topi"],e:"☂️🌧️",m:"Berwaspada sebelum sesuatu berlaku."},
 {s:"Melentur buluh biarlah dari ___",a:"rebungnya",o:["rebungnya","daunnya","akarnya","batangnya"],e:"🎋👶",m:"Mendidik anak biarlah sejak kecil."},
 {s:"Air dicincang tidak akan ___",a:"putus",o:["putus","kering","panas","beku"],e:"💧🔪",m:"Pergaduhan adik-beradik tidak akan berpanjangan."},
 {s:"Hendak seribu daya, tak hendak seribu ___",a:"dalih",o:["dalih","wang","kawan","jalan"],e:"💪🙅",m:"Jika mahu, pasti ada caranya."},
 {s:"Berat sama dipikul, ringan sama ___",a:"dijinjing",o:["dijinjing","dibuang","dimakan","dilihat"],e:"🏋️👜",m:"Senang dan susah dikongsi bersama."},
 {s:"Bagai ___ menanti hujan",a:"pungguk",o:["pungguk","katak","ayam","itik"],e:"🦉🌧️",m:"Mengharapkan sesuatu yang sukar dicapai."},
 {s:"Sedikit-sedikit, lama-lama jadi ___",a:"bukit",o:["bukit","sungai","laut","rumah"],e:"🪙⛰️",m:"Berjimat sedikit demi sedikit akan jadi banyak."},
 {s:"Bersatu teguh, bercerai ___",a:"roboh",o:["roboh","lari","hilang","menang"],e:"🤝🏚️",m:"Perpaduan membawa kekuatan."}
];
/* ================== KOSA KATA LANGKA (untuk minigame) ==================
   w=perkataan, e=emoji klu, m=makna, c=contoh ayat.
   ⚠ GURU: sila semak makna setiap perkataan di PRPM DBP (prpm.dbp.gov.my) sebelum digunakan. */
const KATA_R=[
 {w:"BAYU",e:"🌬️",m:"angin yang bertiup lembut",c:"Bayu pantai bertiup lembut pada waktu petang."},
 {w:"SURIA",e:"☀️",m:"matahari",c:"Cahaya suria menerangi kampung pada waktu pagi."},
 {w:"MENTARI",e:"🌅",m:"matahari",c:"Mentari terbit dari ufuk timur."},
 {w:"RIMBA",e:"🌳",m:"hutan",c:"Harimau tinggal di dalam rimba."},
 {w:"UNGGAS",e:"🐦",m:"burung atau haiwan bersayap",c:"Pelbagai unggas berkicau di dahan pokok."},
 {w:"NUSA",e:"🏝️",m:"pulau; tanah air",c:"Kita mesti mencintai nusa dan bangsa."},
 {w:"PERIGI",e:"🪣",m:"telaga, lubang tempat mengambil air",c:"Nenek menimba air dari perigi."},
 {w:"SELUT",e:"🟫",m:"lumpur",c:"Kasut Ali penuh dengan selut selepas hujan."},
 {w:"TERATAK",e:"🛖",m:"pondok atau rumah kecil",c:"Datuk tinggal di sebuah teratak di tepi sawah."},
 {w:"ANJUNG",e:"🏡",m:"bahagian rumah yang menganjur ke hadapan",c:"Ayah duduk berehat di anjung rumah."},
 {w:"PUSTAKA",e:"📚",m:"buku atau kitab",c:"Dewan Bahasa dan Pustaka menerbitkan banyak buku."},
 {w:"BAHTERA",e:"⛵",m:"kapal atau perahu besar",c:"Bahtera itu belayar merentasi lautan."},
 {w:"PURNAMA",e:"🌕",m:"bulan penuh",c:"Bulan purnama bersinar terang malam ini."},
 {w:"UFUK",e:"🌄",m:"kaki langit",c:"Matahari terbenam di ufuk barat."},
 {w:"KENCANA",e:"👑",m:"emas",c:"Puteri itu memakai mahkota kencana."}
];
const KATA_T=[
 {w:"LAZUARDI",e:"🌌",m:"langit yang berwarna biru",c:"Langit lazuardi kelihatan cerah tanpa awan."},
 {w:"NIRMALA",e:"🤍",m:"bersih, suci dan tidak bernoda",c:"Hati anak kecil itu suci dan nirmala."},
 {w:"KIRANA",e:"✨",m:"sinar atau cahaya",c:"Kirana bulan menerangi jalan kampung."},
 {w:"JENTAYU",e:"🦅",m:"burung dalam cerita dongeng yang mengharapkan hujan",c:"Jentayu ialah burung dalam cerita dongeng Melayu."},
 {w:"CENDEKIAWAN",e:"🎓",m:"orang yang bijak dan berilmu",c:"Cendekiawan itu banyak menulis buku ilmiah."},
 {w:"SANUBARI",e:"💗",m:"hati atau perasaan",c:"Nasihat ibu tersemat di sanubari saya."},
 {w:"SAMUDERA",e:"🌊",m:"lautan yang luas",c:"Kapal itu belayar di tengah samudera."},
 {w:"CAKERAWALA",e:"🌠",m:"langit dengan segala isinya",c:"Bintang-bintang menghiasi cakerawala."},
 {w:"BESTARI",e:"🧠",m:"bijaksana dan berpendidikan baik",c:"Murid bestari sentiasa rajin belajar."},
 {w:"JAUHARI",e:"💎",m:"orang yang pakar menilai permata",c:"Jauhari juga yang mengenal manikam."},
 {w:"MANIKAM",e:"🔴",m:"batu permata",c:"Manikam itu berkilauan di dalam peti."},
 {w:"CANDRAMAWA",e:"🐈",m:"warna hitam bercampur putih (pada bulu kucing)",c:"Kucing candramawa itu berbulu hitam dan putih."},
 {w:"MERGASTUA",e:"🦌",m:"binatang atau haiwan liar",c:"Mergastua bebas berkeliaran di hutan simpan."},
 {w:"PUALAM",e:"🏛️",m:"batu marmar",c:"Lantai istana itu diperbuat daripada pualam."},
 {w:"PAWANA",e:"🍃",m:"angin",c:"Pawana bertiup kencang di puncak bukit."},
 {w:"WAHANA",e:"🚀",m:"alat atau perantara untuk menyampaikan sesuatu",c:"Bahasa ialah wahana ilmu."},
 {w:"HIKMAH",e:"🌟",m:"kebijaksanaan atau kebaikan yang tersembunyi",c:"Setiap kejadian pasti ada hikmahnya."}
];
