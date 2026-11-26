/* =========================================================================
   content.js — cała treść materiału "Sprawdzian 1" wyciągnięta z PDF-a
   Każdy rozdział ma grupy -> sekcje -> bloki.
   Poziomy sekcji: "skrot" | "rozszerzenie" | "detale" | "info"
   Bloki: {t:"p"}, {t:"ul", items:[]}, {t:"def", term, text},
           {t:"table", head:[], rows:[[]]}, {t:"note", text}
   ========================================================================= */
window.BIO = window.BIO || {};

window.BIO.intro = {
  title: "Sprawdzian 1 – materiał do nauki",
  lead:
    "Jądro komórkowe • Cykl komórkowy • Mitoza, mejoza, apoptoza • Gen, budowa i rola kwasów nukleinowych. Rozszerzenie: Wirusy • Klasyfikowanie organizmów (drzewa filogenetyczne, kladogramy).",
  blocks: [
    {
      t: "table",
      head: ["Poziom", "Co to znaczy", "Jak się uczyć"],
      rows: [
        ["① W skrócie", "Minimum, które musisz umieć na pewno", "Naucz się pierwszy, na pamięć"],
        ["② Rozszerzenie", "Mechanizmy, fazy, porównania – „jak i dlaczego”", "Drugie podejście"],
        ["③ Detale", "Liczby, nazwiska, przykłady, ciekawostki", "Na koniec"]
      ]
    },
    {
      t: "note",
      text:
        "Źródła: [P] = Twój podręcznik (przesłane skany). [Z] = uzupełnienie z e-materiałów Zintegrowanej Platformy Edukacyjnej (zpe.gov.pl, MEN) – użyte tam, gdzie podręcznik nie ma danego tematu: jądro komórkowe, cykl komórkowy, mitoza, mejoza, apoptoza, wirusy (budowa i cykle), klasyfikacja i kladogramy. Zakres „rozszerzony” jest oznaczony [R]. Nazewnictwo w Twoim zeszycie ma pierwszeństwo przed moim, jeśli się różni."
    },
    {
      t: "note",
      text:
        "Tryb „Tylko na mój sprawdzian” (przycisk w górnym pasku) wyróżnia materiał podstawowy z tematów 1–4 oraz całe rozdziały 5 i 6 – reszta zostaje ukryta, żebyś nie uczył się na zapas."
    }
  ]
};

window.BIO.chapters = [
  /* ============================ ROZDZIAŁ 1 ============================ */
  {
    id: "r1",
    title: "1. Jądro komórkowe",
    icon: "🔬",
    subtitle: "otoczka • pory • kariolimfa • jąderko • chromatyna • funkcje",
    filterable: true,
    groups: [
      {
        title: null,
        sections: [
          {
            id: "r1-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Jądro komórkowe",
                text:
                  "Największe organellum komórki eukariotycznej (zwykle jedno, kuliste lub owalne). Magazyn DNA i centrum sterowania komórką."
              },
              {
                t: "ul",
                items: [
                  "Budowa: otoczka jądrowa (2 błony, z porami) • kariolimfa (plazma jądrowa) • chromatyna • jąderko.",
                  "Funkcje: przechowywanie informacji genetycznej, replikacja DNA, transkrypcja (powstawanie RNA), tworzenie podjednostek rybosomów (jąderko).",
                  "Brak jądra (np. erytrocyty ssaków, komórki rurek sitowych) → komórka nie dzieli się i żyje krótko."
                ]
              }
            ]
          },
          {
            id: "r1-rozszerzenie",
            level: "rozszerzenie",
            title: "Rozszerzenie",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Otoczka jądrowa – dwie błony; zewnętrzna przechodzi w błony szorstkiej siateczki śródplazmatycznej (ER). Pory jądrowe – umożliwiają komunikację jądra z cytozolem (mRNA i podjednostki rybosomów wychodzą, białka i nukleotydy wchodzą).",
                  "Kariolimfa (nukleoplazma) – koloid z wody i białek (m.in. enzymy syntezy DNA i RNA); w niej zanurzone są chromatyna i jąderko.",
                  "Jąderko – tu powstaje rRNA, który łączy się z białkami w podjednostki rybosomów (potem wychodzą do cytozolu). Jąder może być 1 lub kilka; nie ma własnej błony.",
                  "Chromatyna = DNA + białka (histony). Euchromatyna – luźna, geny aktywne. Heterochromatyna – zbita, nieaktywna; zwykle pod otoczką jądrową i wokół jąderka.",
                  "Chromosomy – postać chromatyny w czasie podziału (skondensowana). Otoczka i jąderko zanikają w profazie/prometafazie, odtwarzają się w telofazie.",
                  "Upakowanie DNA: DNA → nukleosomy (8 histonów rdzeniowych + histon łącznikowy) → włókno 30 nm → pętle → włókno 300 nm → chromosom. Podczas pełnej kondensacji DNA skraca się ok. 9 tys. razy [P]."
                ]
              },
              {
                t: "def",
                term: "Euchromatyna vs heterochromatyna",
                text:
                  "Euchromatyna – luźna, zawiera aktywne geny. Heterochromatyna – silnie skondensowana, z genami nieaktywnymi."
              }
            ]
          },
          {
            id: "r1-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "DNA człowieka w jądrze ma ok. 2 m długości, a jądro tylko 5–8 µm średnicy [P].",
                  "Wyjątki: komórki wielojądrowe (włókna mięśni szkieletowych – nawet kilkaset jąder); w dojrzałych komórkach roślinnych jądro bywa zepchnięte na brzeg przez dużą wakuolę.",
                  "Nieprawidłowości otoczki jądrowej mogą powodować przedwczesne starzenie komórek [Z]."
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  /* ============================ ROZDZIAŁ 2 ============================ */
  {
    id: "r2",
    title: "2. Cykl komórkowy",
    icon: "🔄",
    subtitle: "interfaza (G1, S, G2) • faza M • G0 • punkty kontrolne",
    filterable: true,
    groups: [
      {
        title: null,
        sections: [
          {
            id: "r2-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Cykl komórkowy",
                text: "Okres od powstania komórki do końca jej następnego podziału."
              },
              {
                t: "ul",
                items: [
                  "Składa się z interfazy (G1 → S → G2) i fazy M (mitoza = podział jądra + cytokineza = podział cytoplazmy).",
                  "G1 – wzrost komórki, synteza białek i RNA, budowa organelli. S – replikacja DNA. G2 – dalszy wzrost, synteza białek potrzebnych do podziału (np. wrzeciono). G0 – spoczynek (komórka opuściła cykl).",
                  "W fazie S ilość DNA podwaja się (2c → 4c w komórce 2n)."
                ]
              },
              {
                t: "table",
                head: ["Etap", "Co się dzieje", "Chromosomy (człowiek 2n = 46)", "DNA"],
                rows: [
                  ["G1", "wzrost, synteza białek i RNA", "46 chromosomów, każdy z 1 chromatydą (2n)", "2c"],
                  ["S", "replikacja DNA; chromosomy się podwajają (powstają chromatydy siostrzane)", "—", "2c → 4c"],
                  ["G2", "wzrost, przygotowanie do mitozy", "46 chromosomów, każdy z 2 chromatydami (2n)", "4c"],
                  ["M (mitoza)", "podział jądra, potem cytokineza; chromatydy rozchodzą się do komórek potomnych", "po podziale 2n", "po podziale 2c"]
                ]
              }
            ]
          },
          {
            id: "r2-rozszerzenie",
            level: "rozszerzenie",
            title: "Rozszerzenie",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Regulacja: przejście przez punkty kontrolne zależy od aktywnego kompleksu cykliny (swoistej dla etapu) i kinazy.",
                  "Punkt kontrolny G1/S – czy komórka jest dość duża, czy środowisko sprzyja, czy DNA nie jest uszkodzone. G2/M – czy DNA jest w pełni skopiowane i nieuszkodzone.",
                  "Brak sygnału w G1 → komórka wchodzi w G0 (większość komórek ciała jest w G0; niektóre, np. wątroby, mogą wrócić do G1).",
                  "Uszkodzenie DNA (np. promieniowanie) → białka naprawcze wstrzymują replikację [P]. Replikacja zachodzi tylko raz w cyklu (białka inicjujące są odłączane po powstaniu oczka) [P].",
                  "Czas cyklu zależy od rodzaju komórki i gatunku; najbardziej zmienne czasowo są G1 i G0."
                ]
              }
            ]
          },
          {
            id: "r2-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Komórka haploidalna: 1c → 2c w fazie S; diploidalna: 2c → 4c.",
                  "Mitoza trwa ok. godziny, mejoza od kilkunastu godzin do nawet kilkudziesięciu lat (ssaki)."
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  /* ============================ ROZDZIAŁ 3 ============================ */
  {
    id: "r3",
    title: "3. Mitoza, mejoza, apoptoza",
    icon: "🧫",
    subtitle: "mitoza • mejoza • crossing-over • apoptoza vs nekroza",
    filterable: true,
    groups: [
      {
        title: "A. Mitoza [Z]",
        sections: [
          {
            id: "r3a-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Mitoza",
                text:
                  "Podział jądra, w którym powstają 2 jądra potomne z takim samym zestawem chromosomów jak komórka wyjściowa (2n → 2n)."
              },
              {
                t: "ul",
                items: [
                  "Fazy: profaza → (prometafaza) → metafaza → anafaza → telofaza, potem cytokineza.",
                  "Znaczenie: wzrost organizmu, regeneracja i odnowa tkanek, rozmnażanie bezpłciowe (wegetatywne), stała liczba chromosomów."
                ]
              },
              {
                t: "table",
                head: ["Faza", "Najważniejsze zdarzenia"],
                rows: [
                  ["Profaza", "kondensacja chromatyny w chromosomy (każdy z 2 chromatydami), zanik jąderka, tworzenie wrzeciona kariokinetycznego (centrosomy rozchodzą się do biegunów)"],
                  ["Prometafaza", "zanik otoczki jądrowej, włókna wrzeciona przyłączają się do centromerów chromosomów"],
                  ["Metafaza", "chromosomy maksymalnie skondensowane, ustawione w płaszczyźnie równikowej"],
                  ["Anafaza", "rozdzielenie chromatyd siostrzanych, wędrują do przeciwnych biegunów"],
                  ["Telofaza", "dekondensacja chromosomów (znów chromatyna), odtworzenie otoczki jądrowej i jąderek – 2 jądra potomne"],
                  ["Cytokineza", "podział cytoplazmy → 2 komórki potomne (u roślin powstaje przegroda – różni się od zwierząt)"]
                ]
              }
            ]
          },
          {
            id: "r3a-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Odkrycie mitozy (lata 80. XIX w.) wiąże się m.in. z pracami Wacława Mayzla.",
                  "Komórka potomna zaczyna nowy cykl (G1)."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "B. Mejoza [Z]",
        sections: [
          {
            id: "r3b-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Mejoza",
                text:
                  "Dwa podziały jądra → z 1 komórki diploidalnej (2n) powstają 4 komórki haploidalne (n)."
              },
              {
                t: "ul",
                items: [
                  "Powstają gamety (zwierzęta) lub zarodniki (rośliny, grzyby). Zachodzi tylko u eukariontów.",
                  "Crossing-over (profaza I) = wymiana odcinków chromatyd niesiostrzanych chromosomów homologicznych → zmienność.",
                  "Mejoza I = redukcyjny (rozchodzą się chromosomy homologiczne). Mejoza II = jak mitoza (rozchodzą się chromatydy)."
                ]
              },
              {
                t: "table",
                head: ["Cecha", "Mitoza", "Mejoza"],
                rows: [
                  ["Liczba podziałów", "1", "2 (mejoza I i II)"],
                  ["Liczba komórek potomnych", "2", "4"],
                  ["Ploidalność komórek potomnych", "taka sama jak macierzystej (np. 2n)", "zredukowana o połowę (n)"],
                  ["Rola", "wzrost, regeneracja, rozmnażanie bezpłciowe", "wytwarzanie gamet / zarodników"],
                  ["Crossing-over", "nie zachodzi", "zachodzi (profaza I)"],
                  ["Zmienność genetyczna", "nie zwiększa", "zwiększa"]
                ]
              }
            ]
          },
          {
            id: "r3b-rozszerzenie",
            level: "rozszerzenie",
            title: "Rozszerzenie",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Profaza I – koniugacja chromosomów homologicznych w biwalenty, crossing-over, powstają chiazmy; zanika otoczka i jąderko, powstaje wrzeciono.",
                  "Metafaza I – biwalenty w płaszczyźnie równikowej. Anafaza I – rozdzielenie chromosomów homologicznych (nie chromatyd). Telofaza I – 2 komórki (n, 2c).",
                  "Mejoza II (profaza II → telofaza II): chromatydy siostrzane się rozdzielają → 4 komórki (n, 1c).",
                  "Znaczenie: zmniejszenie liczby chromosomów o połowę (po zapłodnieniu wraca 2n), źródło zmienności genetycznej (crossing-over + niezależna segregacja chromosomów w anafazie I) → różnorodność potomstwa."
                ]
              }
            ]
          },
          {
            id: "r3b-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Typowe oznaczenia: metafaza I – 2n, 4c; anafaza I – (n, 2c) + (n, 2c); metafaza II – (n, 2c) (n, 2c); gamety – n, 1c.",
                  "Człowiek: 2n = 46, gamety n = 23 (genom 1n 1c = 1600 mln pz, komórka 2n 2c = 3200 mln pz) [P]."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "C. Apoptoza i nekroza [Z]",
        sections: [
          {
            id: "r3c-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Apoptoza",
                text: "Zaprogramowana, kontrolowana śmierć komórki („samobójstwo”), bez stanu zapalnego."
              },
              {
                t: "def",
                term: "Nekroza",
                text: "Niekontrolowana śmierć w wyniku uszkodzenia (uraz, czynniki fizyczne) – z zapaleniem."
              },
              {
                t: "ul",
                items: [
                  "Znaczenie apoptozy: kształtowanie struktur w rozwoju zarodkowym (np. rozdzielanie palców), usuwanie komórek uszkodzonych, zakażonych i niepotrzebnych, równowaga z mitozą (stała liczba komórek)."
                ]
              },
              {
                t: "table",
                head: ["Cecha", "Apoptoza", "Nekroza"],
                rows: [
                  ["Przyczyna", "sygnał wewnętrzny lub zewnętrzny, zapisany genetycznie", "uszkodzenie (uraz, toksyny, niedotlenienie)"],
                  ["Wygląd komórki", "kurczy się, chromatyna kondensuje, jądro ulega fragmentacji", "pęcznieje komórka i organelle, błona pęka"],
                  ["Zawartość komórki", "zamknięta w błonie – ciałka apoptotyczne", "wylewa się do otoczenia"],
                  ["Usuwanie szczątków", "fagocytoza przez makrofagi / komórki układu odpornościowego", "uszkadza sąsiednie komórki"],
                  ["Stan zapalny", "brak", "jest"]
                ]
              }
            ]
          },
          {
            id: "r3c-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Kolejność w apoptozie: kurczenie komórki → kondensacja chromatyny → fragmentacja jądra (enzymy) → powstanie ciałek apoptotycznych → ich fagocytoza.",
                  "Enzymy wykonawcze apoptozy to kaspazy (proteazy). Apoptoza jest procesem przeciwstawnym do mitozy; jej zaburzenia sprzyjają m.in. nowotworom."
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  /* ============================ ROZDZIAŁ 4 ============================ */
  {
    id: "r4",
    title: "4. Gen, budowa i rola kwasów nukleinowych",
    icon: "🧬",
    subtitle: "DNA • RNA • replikacja • geny i genomy",
    filterable: true,
    groups: [
      {
        title: "A. Nukleotyd i kwasy nukleinowe [P]",
        sections: [
          {
            id: "r4a-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Kwasy nukleinowe",
                text:
                  "Polimery zbudowane z nukleotydów. DNA = materiał genetyczny wszystkich organizmów i części wirusów; RNA = materiał genetyczny pozostałych wirusów, a w komórce uczestniczy w ekspresji genów."
              },
              {
                t: "def",
                term: "Nukleotyd",
                text: "Cukier (pięciowęglowy) + reszta fosforanowa (H3PO4) + zasada azotowa."
              },
              {
                t: "ul",
                items: [
                  "Zasady: puryny (dwupierścieniowe): A, G; pirymidyny (jednopierścieniowe): C, T (w RNA zamiast T jest U)."
                ]
              },
              {
                t: "table",
                head: ["Cecha", "DNA", "RNA"],
                rows: [
                  ["Cukier", "deoksyryboza", "ryboza"],
                  ["Zasady", "A, G, C, T", "A, G, C, U"],
                  ["Struktura", "zwykle dwuniciowa (podwójna helisa)", "zwykle jednoniciowa"],
                  ["Rodzaje", "jeden", "mRNA, rRNA, tRNA (+ snRNA, miRNA, siRNA…)"],
                  ["Rola", "przechowuje informację genetyczną, dziedziczenie", "udział w ekspresji genów (mRNA – matryca, rRNA – rybosomy, tRNA – transport aminokwasów)"]
                ]
              }
            ]
          },
          {
            id: "r4a-rozszerzenie",
            level: "rozszerzenie",
            title: "Rozszerzenie",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Deoksyryboza/ryboza + zasada = nukleozyd (wiązanie N-glikozydowe); nukleozyd + reszta fosforanowa = nukleotyd (wiązanie estrowe).",
                  "Nukleotydy łączą się wiązaniami 3′,5′-fosfodiestrowymi (cukier jednego nukleotydu – reszta fosforanowa następnego) → polarny łańcuch: koniec 5′ = reszta fosforanowa, koniec 3′ = grupa –OH.",
                  "Podwójna helisa DNA: dwa łańcuchy skręcone w prawo, szkielet cukrowo-fosforanowy na zewnątrz, zasady do środka. Nici są komplementarne i antyrównoległe. Trzymają je wiązania wodorowe: A=T (2), C≡G (3) + oddziaływania hydrofobowe.",
                  "Zapis komplementarny: 5′-AATGCGT-3′ ↔ 3′-TTACGCA-5′. Reguła Chargaffa: A = T i C = G (nie dotyczy ssDNA).",
                  "Typy RNA: mRNA – przenosi informację z DNA, krótkotrwały, matryca do syntezy białka; rRNA – składnik rybosomów (są też rybozymy); tRNA – 74–90 nukleotydów, ma antykodon, wiąże jeden rodzaj aminokwasu. RNA kodujący (mRNA) to 4–5 %, niekodujący 95–96 %."
                ]
              }
            ]
          },
          {
            id: "r4a-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "DNA odkryto w 1869 r.; struktura helisy: Watson i Crick, 1953 (zdjęcia rentgenowskie R. Franklin z zespołu Wilkinsa). Pełny skręt helisy = 10 par zasad.",
                  "Długość DNA podaje się w parach zasad (pz).",
                  "Przykład obliczeniowy: C = 18 % → G = 18 % → A + T = 64 % → A = 32 %. Jeśli podane liczby nie spełniają A = T i G = C, cząsteczka jest jednoniciowa (lub to RNA)."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "B. Skąd wiadomo, że DNA niesie informację (doświadczenia) [P]",
        sections: [
          {
            id: "r4b-info",
            level: "info",
            title: "Kluczowe doświadczenia",
            essential: true,
            blocks: [
              {
                t: "table",
                head: ["Rok", "Badacze", "Wynik / wniosek"],
                rows: [
                  ["1928", "Griffith (myszy, dwoinki zapalenia płuc, szczepy S i R)", "żywe R + martwe S → mysz umiera; bakterie chorobotwórcze przekazują cechę niechorobotwórczym (nie wiadomo jaki związek)"],
                  ["1944", "Avery, MacLeod, McCarty", "zniszczenie DNA (nie białek, nie RNA) uniemożliwiło przekazanie cechy → nośnik = DNA"],
                  ["1952", "Hershey i Chase (bakteriofag T2, 35S i 32P)", "32P (DNA) wnika do bakterii, 35S (białko kapsydu) zostaje na zewnątrz → informację niesie DNA"],
                  ["1958", "Meselson i Stahl (15N/14N, wirowanie w CsCl)", "replikacja DNA jest semikonserwatywna"]
                ]
              }
            ]
          }
        ]
      },
      {
        title: "C. Replikacja DNA (skrót) [P]",
        sections: [
          {
            id: "r4c-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Replikacja semikonserwatywna",
                text: "Każda nowa cząsteczka DNA ma jedną nić starą (matrycową) i jedną nową."
              },
              {
                t: "ul",
                items: [
                  "Powielenie DNA w fazie S; synteza zawsze 5′→3′; zaczyna się w miejscu ori (oczko replikacyjne, widełki).",
                  "Enzymy: helikaza (rozplata), prymaza (startery RNA), polimeraza III (nowa nić), polimeraza I (usuwa startery, wypełnia luki), ligaza (łączy fragmenty).",
                  "Nić wiodąca – ciągła; opóźniona – z fragmentów Okazaki."
                ]
              }
            ]
          },
          {
            id: "r4c-rozszerzenie",
            level: "rozszerzenie",
            title: "Rozszerzenie",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "Etapy: inicjacja → elongacja → terminacja. Prokarioty: jedno ori, chromosom kolisty; eukarioty: wiele ori, chromosomy liniowe.",
                  "Końce chromosomów eukariotycznych skracają się z każdą replikacją; odbudowuje je telomeraza (aktywna m.in. w komórkach embrionalnych, macierzystych, płciowych i nowotworowych). Polimeraza DNA poprawia własne błędy."
                ]
              }
            ]
          }
        ]
      },
      {
        title: "D. Gen i genom [P]",
        sections: [
          {
            id: "r4d-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Gen",
                text: "Odcinek DNA z informacją o białku lub RNA. Część strukturalna + części regulatorowe (m.in. promotor)."
              },
              {
                t: "ul",
                items: [
                  "Geny ciągłe (prokarioty) – bez intronów. Geny nieciągłe (eukarioty) – eksony (kodujące) + introny (niekodujące).",
                  "Genom = cała informacja genetyczna komórki = geny + DNA pozagenowy (sekwencje powtarzalne, pseudogeny).",
                  "Prokarioty: chromosom bakteryjny (nukleoid) + plazmidy. Eukarioty: genom jądrowy + organellowy (mitochondria, chloroplasty). Haplont = 1n, diplont = 2n."
                ]
              }
            ]
          },
          {
            id: "r4d-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: false,
            blocks: [
              {
                t: "ul",
                items: [
                  "U człowieka DNA pozagenowy to ok. 70 % genomu; człowiek ma ok. 20 000 genów i 3200 mln pz.",
                  "Genom mitochondrialny człowieka: kolisty, 16 569 pz, 37 genów. Plazmidy mogą nieść np. oporność na antybiotyki."
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  /* ============================ ROZDZIAŁ 5 ============================ */
  {
    id: "r5",
    title: "5. [R] Wirusy – molekularne pasożyty",
    icon: "🦠",
    subtitle: "budowa • cykle infekcyjne • retrowirusy • genomy",
    filterable: false,
    groups: [
      {
        title: null,
        sections: [
          {
            id: "r5-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Wirusy",
                text:
                  "Bezkomórkowe czynniki zakaźne – obligatoryjne pasożyty wewnątrzkomórkowe: nie mają własnego metabolizmu i mogą się namnażać tylko w komórce gospodarza."
              },
              {
                t: "def",
                term: "Wirion",
                text:
                  "Cała cząstka wirusa = genom (DNA albo RNA) + kapsyd (białkowa osłona z kapsomerów) + u części wirusów osłonka lipidowa z glikoproteinami."
              },
              {
                t: "ul",
                items: [
                  "Dwa cykle infekcyjne bakteriofagów: lityczny (komórka ginie – liza) i lizogeniczny (DNA faga wbudowuje się w chromosom bakterii)."
                ]
              }
            ]
          },
          {
            id: "r5-rozszerzenie",
            level: "rozszerzenie",
            title: "Rozszerzenie",
            essential: true,
            blocks: [
              {
                t: "ul",
                items: [
                  "Genom wirusa: DNA lub RNA; jedno- lub dwuniciowy; liniowy lub kolisty. Mało genów (od 3 do ponad 200), bo wykorzystują aparat komórki gospodarza (np. rybosomy). Geny mogą zachodzić na siebie [P].",
                  "Osłonka lipidowa pochodzi z błon gospodarza, ale ma wirusowe białka/glikoproteiny, które rozpoznają receptory komórki i umożliwiają wniknięcie.",
                  "Kształt: kulisty (np. HIV, SARS-CoV-2, grypa), złożony – bakteriofag (wielościenna główka + ogonek z włóknami, rozpoznają komórkę bakterii).",
                  "Cykl lityczny (ok. 30 min): adsorpcja → wnikanie (wstrzyknięcie DNA) → utajenie → replikacja i synteza białek → składanie wirionów → elucja (liza komórki).",
                  "Cykl lizogeniczny: DNA faga łączy się z chromosomem bakterii (profag), replikuje się razem z nim przez wiele pokoleń; pod wpływem czynników środowiska może przejść w cykl lityczny. Komórka nie ginie od razu.",
                  "Wirusy zwierzęce (np. koronawirus) – etapy: adsorpcja (glikoproteiny wiążą receptory) → wnikanie (kapsyd do cytoplazmy, rozpad) → replikacja genomu → translacja białek wirusa na rybosomach gospodarza → składanie → uwolnienie (np. odpączkowanie) [P].",
                  "Wirusy RNA: replikuje je polimeraza RNA zależna od RNA (kodowana przez wirusa). Retrowirusy (np. HIV): z RNA powstaje DNA przez odwrotną transkrypcję (odwrotna transkryptaza): RNA → hybryda RNA–DNA → ssDNA → dsDNA; DNA włącza się do genomu gospodarza [P]."
                ]
              },
              {
                t: "table",
                head: ["Cecha", "Cykl lityczny", "Cykl lizogeniczny"],
                rows: [
                  ["Los komórki", "liza (śmierć), uwolnienie wirionów", "komórka żyje i dzieli się"],
                  ["Materiał genetyczny faga", "replikuje się niezależnie, tworzy się wiele wirionów", "wbudowany w chromosom bakterii (profag), kopiowany z nim"],
                  ["Czas", "krótki (ok. 30 min)", "długotrwały (wiele pokoleń)"],
                  ["Przejście", "—", "może przejść w lityczny pod wpływem czynników"]
                ]
              }
            ]
          },
          {
            id: "r5-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: true,
            blocks: [
              {
                t: "ul",
                items: [
                  "Wiroidy – pasożyty roślin: jednoniciowy, zamknięty RNA z kilkuset nukleotydów, z fragmentami dwuniciowymi [P].",
                  "RNA wirusów roślinnych (np. wirus mozaiki tytoniu), zwierzęcych (grypa, HIV, SARS-CoV-2). RNA jest mniej stabilny niż DNA – więcej błędów przy kopiowaniu [P].",
                  "Genom bakteriofaga φX174: kolisty ssDNA, 5386 pz, 11 genów, część genów zachodzi na siebie [P].",
                  "Wirusy klasyfikuje się m.in. wg wielkości, kształtu, obecności osłonki i rodzaju kwasu nukleinowego [Z]."
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  /* ============================ ROZDZIAŁ 6 ============================ */
  {
    id: "r6",
    title: "6. [R] Klasyfikowanie organizmów",
    icon: "🌳",
    subtitle: "systematyka • takson • kladystyka • drzewa filogenetyczne i kladogramy",
    filterable: false,
    groups: [
      {
        title: null,
        sections: [
          {
            id: "r6-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "def",
                term: "Systematyka",
                text:
                  "Wyróżnianie, nazywanie i klasyfikacja grup organizmów (taksonów) na podstawie ich pokrewieństwa ewolucyjnego. Filogeneza = historia rozwoju rodowego grupy."
              },
              {
                t: "def",
                term: "Takson",
                text: "Formalna jednostka klasyfikacji; taksony tworzą hierarchię. Podstawowy takson = gatunek."
              },
              {
                t: "ul",
                items: [
                  "Kladystyka (Hennig, 1950): klasyfikuje wg zasady, że każda grupa musi być monofiletyczna.",
                  "Drzewo filogenetyczne / kladogram = diagram pokazujący pokrewieństwo; klad = wspólny przodek + wszyscy jego potomkowie."
                ]
              }
            ]
          },
          {
            id: "r6-rozszerzenie",
            level: "rozszerzenie",
            title: "Rozszerzenie",
            essential: true,
            blocks: [
              {
                t: "ul",
                items: [
                  "Hierarchia taksonów (od najniższego): gatunek → rodzaj → rodzina → rząd → gromada/klasa → typ (u roślin: gromada) → królestwo → domena. Nazwa gatunku: nomenklatura binominalna (rodzaj + epitet gatunkowy, np. Homo sapiens).",
                  "Domeny: bakterie, archeowce, eukarionty (bakterie i archeowce różnią się m.in. składem błon i częścią procesów molekularnych).",
                  "Metody: dawniej dane anatomiczne, embriologiczne i paleontologiczne; dziś także molekularne (porównywanie sekwencji DNA/białek – im bardziej podobne, tym bliższe pokrewieństwo). Klasyczna systematyka ewolucyjna dopuszcza grupy parafiletyczne; kladystyka – tylko monofiletyczne.",
                  "Homologia – podobieństwo ze wspólnego pochodzenia (np. kończyna przednia ssaków: ręka, skrzydło nietoperza, płetwa wieloryba). Analogia / konwergencja – podobieństwo cech bez wspólnego pochodzenia, z przystosowania do podobnych warunków (np. skrzydła ptaka i owada).",
                  "Synapomorfia – wspólna cecha pochodna (apomorfia) dzielona przez ≥ 2 taksony, odziedziczona po najbliższym wspólnym przodku – podstawa wyróżniania kladów."
                ]
              },
              {
                t: "table",
                head: ["Grupa", "Definicja", "Uwaga"],
                rows: [
                  ["Monofiletyczna (klad, holofiletyczna)", "wspólny przodek + wszyscy jego potomkowie", "jedyna uznawana w kladystyce"],
                  ["Parafiletyczna", "wspólny przodek, ale nie wszyscy potomkowie", "np. „gady” bez ptaków"],
                  ["Polifiletyczna", "taksony z różnych, niezależnych linii; podobieństwo z konwergencji", "nie ma wspólnego przodka tej grupy"]
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Jak czytać drzewo filogenetyczne i kladogram [Z]",
        sections: [
          {
            id: "r6-tree-skrot",
            level: "skrot",
            title: "W skrócie",
            essential: true,
            blocks: [
              {
                t: "ul",
                items: [
                  "Liście (końce) = badane taksony. Węzeł = rozgałęzienie = hipotetyczny wspólny przodek (zdarzenie dywergencji). Gałąź = linia rozwojowa. Korzeń (drzewo ukorzenione) = wspólny przodek wszystkich i kierunek czasu.",
                  "Im „młodszy” (bliżej liści) wspólny węzeł dwóch taksonów, tym bliższe pokrewieństwo.",
                  "Kladogram pokazuje tylko kolejność rozgałęzień (hierarchię pokrewieństwa) – nie czas."
                ]
              }
            ]
          },
          {
            id: "r6-tree-rozszerzenie",
            level: "rozszerzenie",
            title: "Rozszerzenie",
            essential: true,
            blocks: [
              {
                t: "ul",
                items: [
                  "Drzewo filogenetyczne może uwzględniać czas lub rozmiar zmian; filogram – długość gałęzi proporcjonalna do liczby zmian ewolucyjnych. Drzewa to hipotezy, nie fakty.",
                  "Grupa zewnętrzna (outgrupa) – takson najdalej spokrewniony z badanymi, służy do ukorzenienia drzewa. Grupa wewnętrzna – badane, pokrewne taksony.",
                  "Kolejność liści na końcu nie ma znaczenia – gałęzie można obracać wokół węzła; liczy się tylko to, gdzie są węzły.",
                  "Jak rozpoznać grupę: zaznacz węzeł i sprawdź, czy w grupie są wszyscy potomkowie (monofiletyczna), czy brakuje części (parafiletyczna), czy łączysz odległe gałęzie (polifiletyczna)."
                ]
              }
            ]
          },
          {
            id: "r6-tree-detale",
            level: "detale",
            title: "Detale i liczby",
            essential: true,
            blocks: [
              {
                t: "ul",
                items: [
                  "Drzewo ukorzenione ma wyznaczonego wspólnego przodka wszystkich grup – pozwala określić kierunek ewolucji w czasie [Z].",
                  "Do zbudowania kladogramu używa się cech morfologicznych, fizjologicznych, molekularnych i paleontologicznych [Z]."
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  /* ============================ ROZDZIAŁ 7 ============================ */
  {
    id: "r7",
    title: "7. Zadania z powtórki – rozwiązania i triki",
    icon: "✏️",
    subtitle: "zadania Z 13.4 – Z 13.23 + zadanie z ekspresji informacji genetycznej",
    filterable: false,
    groups: [
      {
        title: "Rozwiązania zadań testowych",
        sections: [
          {
            id: "r7-info",
            level: "info",
            title: "Odpowiedzi i uzasadnienia",
            essential: true,
            blocks: [
              {
                t: "note",
                text:
                  "To rozwiązania na podstawie materiału z podręcznika – jeśli masz klucz od nauczyciela, porównaj. Zadanie 13.9 oraz części 13.3–13.4 nie były w całości widoczne na zdjęciach, więc ich nie rozwiązano."
              },
              {
                t: "table",
                head: ["Zad.", "Odp.", "Dlaczego"],
                rows: [
                  ["13.5", "B", "puryny = A, G; pirymidyny = T, C, U"],
                  ["13.6", "B – zasady purynowej", "wzór: dwa pierścienie (6 + 5), grupy C=O i NH2 → guanina (purynowa)"],
                  ["13.7", "B – H3PO4", "w nukleotydzie jest reszta kwasu fosforowego(V), czyli ortofosforowego H3PO4"],
                  ["13.8", "B – fosforanem i cukrem", "wiązanie 3′,5′-fosfodiestrowe łączy resztę fosforanową jednego i cukier drugiego nukleotydu"],
                  ["13.10", "C", "trójkąt łączy dwa cukry = reszta –P; prostokąt przy zasadzie = cukier; kółko (wiązania wodorowe) = zasada azotowa"],
                  ["13.11", "C – Watson i Crick, 1953", "Avery i in. 1944 – DNA nośnikiem informacji; Mendel – prawa dziedziczenia"],
                  ["13.12", "C", "wiązanie fosfodiestrowe: –CH2–O–P(=O)(OH)–O–C– (fosforan między dwoma cukrami); A to wiązanie peptydowe, D – estrowe karboksylowe"],
                  ["13.13", "C – adeniny", "T = A (w RNA adeninie odpowiada U)"],
                  ["13.14", "D", "A i G to obie puryny – nie są komplementarne; pary tworzą puryna + pirymidyna (A–T, G–C)"],
                  ["13.15", "D – dane niewystarczające", "puryn = pirymidyn i wiązania wodorowe (też w RNA z fragmentami dwuniciowymi, np. tRNA); nie wiemy, czy jest T czy U ani czy nić jest kolista"],
                  ["13.16", "B – I i III", "I = adenina, III = H3PO4 (reszta fosforanowa). II to deoksyryboza (brak OH przy C2′, DNA), IV – cukier niepasujący (z CH2OH przy anomerycznym C); RNA ma rybozę"],
                  ["13.17", "A", "reguła Chargaffa: ilość puryn = ilość pirymidyn (A + G = T + C)"],
                  ["13.18", "C – podwójna helisa", "struktura II-rzędowa DNA = podwójna helisa (fibryla chromatynowa i chromatyda to wyższe poziomy upakowania)"],
                  ["13.20", "B – sekwencją zasad", "kot i królik mają te same 4 zasady, ten sam rodzaj wiązań i budowę nukleotydów; różni je kolejność nukleotydów"],
                  ["13.21", "C", "A–T = 2 wiązania (=), G–C = 3 wiązania (≡); w DNA nie ma U, a G nie paruje z A"],
                  ["13.22", "D", "DNA jest w jądrze, mitochondriach i chloroplastach (genom organellowy)"],
                  ["13.23", "A – wiązaniami wodorowymi", "zasady naprzeciw siebie łączą wiązania wodorowe; peptydowe łączą aminokwasy"]
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Zadanie „Połącz w pary” (rodzaj kwasu – funkcja)",
        sections: [
          {
            id: "r7-pary",
            level: "info",
            title: "Dopasowanie",
            essential: true,
            blocks: [
              {
                t: "table",
                head: ["Kwas", "Dopasowanie"],
                rows: [
                  ["1. DNA", "D – przechowuje informację genetyczną o budowie białka"],
                  ["2. rRNA", "A – składnik struktury (rybosomu), na której odbywa się synteza białka"],
                  ["3. mRNA", "B – przenosi informację o budowie białka z jądra do cytozolu"],
                  ["4. tRNA", "C – odczytuje informację (antykodon) i transportuje aminokwasy do syntezy"]
                ]
              }
            ]
          }
        ]
      },
      {
        title: "Triki do takich zadań",
        sections: [
          {
            id: "r7-triki",
            level: "skrot",
            title: "W skrócie (triki)",
            essential: true,
            blocks: [
              {
                t: "ul",
                items: [
                  "Puryna czy pirymidyna? Puryny (A, G) – dwa pierścienie; pirymidyny (C, T, U) – jeden. Zapamiętaj: „PURY-ny = A, G” („Agent G”).",
                  "Pary zasad: A=T (2), G≡C (3); w RNA A=U. Zawsze puryna + pirymidyna.",
                  "Wiązania: między nukleotydami w nici – fosfodiestrowe (kowalencyjne); między zasadami – wodorowe; między aminokwasami – peptydowe.",
                  "Chargaff: A=T, G=C ⇒ A+G = T+C = 50 %. Z %C wylicz %G (to samo), resztę podziel na pół dla A i T.",
                  "DNA czy RNA? Jest T lub deoksyryboza → DNA. Jest U lub ryboza → RNA. Dane „ilość puryn = pirymidyn” nie rozstrzygają (RNA z fragmentami dwuniciowymi też tak może mieć).",
                  "Ile wiązań wodorowych? Policz A–T ×2 i G–C ×3."
                ]
              }
            ]
          }
        ]
      }
    ]
  },

  /* ============================ ROZDZIAŁ 8 ============================ */
  {
    id: "r8",
    title: "8. Pytania kontrolne",
    icon: "🃏",
    subtitle: "zakryj odpowiedź i odpowiadaj z pamięci",
    filterable: false,
    kind: "flashcards",
    groups: [],
    flashcards: [
      { cat: "Jądro komórkowe", q: "Z czego zbudowane jest jądro komórkowe?", a: "Z otoczki jądrowej (dwie błony z porami), kariolimfy, chromatyny i jąderka." },
      { cat: "Jądro komórkowe", q: "Jaką funkcję pełnią pory jądrowe?", a: "Umożliwiają komunikację jądra z cytozolem – transport cząsteczek (np. mRNA, podjednostki rybosomów) między jądrem a cytozolem." },
      { cat: "Jądro komórkowe", q: "Co powstaje w jąderku?", a: "rRNA, który łączy się z białkami w podjednostki rybosomów; potem trafiają do cytozolu." },
      { cat: "Jądro komórkowe", q: "Czym różni się euchromatyna od heterochromatyny?", a: "Euchromatyna jest luźna i zawiera aktywne geny, a heterochromatyna silnie skondensowana, z genami nieaktywnymi." },
      { cat: "Jądro komórkowe", q: "Dlaczego DNA mieści się w jądrze, mimo że jest wielokrotnie dłuższe od niego?", a: "Jest upakowane: nawinięte na histony (nukleosomy), a dalej we włókna 30 nm, pętle i chromosomy." },
      { cat: "Cykl komórkowy", q: "Z jakich faz składa się cykl komórkowy?", a: "Z interfazy (G1, S, G2) oraz fazy M (mitoza i cytokineza)." },
      { cat: "Cykl komórkowy", q: "Co dzieje się w fazie S?", a: "Zachodzi replikacja DNA, więc ilość DNA podwaja się (np. 2c → 4c)." },
      { cat: "Cykl komórkowy", q: "Co to jest faza G0?", a: "Faza spoczynku – komórka opuściła cykl i się nie dzieli (może wrócić do G1, np. komórki wątroby)." },
      { cat: "Cykl komórkowy", q: "Jakie punkty kontrolne wyróżniamy w cyklu komórkowym?", a: "G1/S (wielkość komórki, uszkodzenia DNA) oraz G2/M (czy DNA jest w pełni skopiowane i nieuszkodzone)." },
      { cat: "Cykl komórkowy", q: "Jakie białka regulują przejście przez punkty kontrolne?", a: "Aktywny kompleks cykliny (swoistej dla etapu) i kinazy." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Wymień fazy mitozy w kolejności.", a: "Profaza, (prometafaza), metafaza, anafaza i telofaza; potem cytokineza." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Co dzieje się w anafazie mitozy?", a: "Chromatydy siostrzane rozdzielają się i wędrują do przeciwnych biegunów komórki." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Jakie znaczenie ma mitoza?", a: "Umożliwia wzrost, regenerację i odnowę tkanek oraz rozmnażanie bezpłciowe, zachowując stałą liczbę chromosomów." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Czym różni się mejoza od mitozy?", a: "Mejoza ma dwa podziały i daje 4 komórki haploidalne (z crossing-over), a mitoza ma jeden podział i daje 2 komórki o takiej samej ploidalności." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Co to jest crossing-over i jakie ma znaczenie?", a: "To wymiana odcinków chromatyd niesiostrzanych chromosomów homologicznych w profazie I mejozy; zwiększa zmienność genetyczną." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Które podziały mejozy są redukcyjne?", a: "Pierwszy – rozchodzą się chromosomy homologiczne i liczba chromosomów spada z 2n do n." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Dlaczego mejoza jest ważna dla rozmnażania płciowego?", a: "Powstają gamety n, więc po zapłodnieniu przywracana jest liczba 2n; dodatkowo mejoza zwiększa różnorodność potomstwa." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Czym jest apoptoza i czym różni się od nekrozy?", a: "Apoptoza to zaprogramowana, kontrolowana śmierć komórki (ciałka apoptotyczne, bez zapalenia), a nekroza to niekontrolowana śmierć po uszkodzeniu, z pęknięciem komórki i stanem zapalnym." },
      { cat: "Mitoza, mejoza, apoptoza", q: "Podaj dwa przykłady znaczenia apoptozy.", a: "Kształtowanie zarodka (np. rozdzielanie palców) oraz usuwanie uszkodzonych lub niepotrzebnych komórek." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Z czego zbudowany jest nukleotyd DNA?", a: "Z deoksyrybozy, reszty fosforanowej i zasady azotowej (A, T, G lub C)." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Czym różnią się DNA i RNA?", a: "DNA ma deoksyrybozę, tyminę i zwykle dwie nici, a RNA rybozę, uracyl i zwykle jedną nić." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Jakim wiązaniem łączą się nukleotydy w nici i co łączy dwie nici DNA?", a: "W nici – wiązania 3′,5′-fosfodiestrowe, a dwie nici łączą wiązania wodorowe między zasadami." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Co mówi reguła Chargaffa?", a: "W dwuniciowym DNA ilość A jest równa ilości T, a ilość C równa ilości G." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Wymień trzy rodzaje RNA i ich funkcje.", a: "mRNA niesie informację o białku, rRNA buduje rybosomy, a tRNA transportuje aminokwasy." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Co udowodnili Hershey i Chase?", a: "Że informację genetyczną bakteriofaga niesie DNA, a nie białko." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Jak działa replikacja semikonserwatywna?", a: "Każda nowa cząsteczka DNA ma jedną nić starą, matrycową, i jedną nową." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Co to jest gen i czym różnią się geny ciągłe od nieciągłych?", a: "Gen to odcinek DNA kodujący białko lub RNA; geny ciągłe nie mają intronów, a nieciągłe składają się z eksonów i intronów." },
      { cat: "Kwasy nukleinowe, geny, genomy", q: "Z czego składa się genom komórki prokariotycznej i eukariotycznej?", a: "Prokariotycznej – z chromosomu bakteryjnego i plazmidów, eukariotycznej – z genomu jądrowego i organellowego." },
      { cat: "Wirusy [R]", q: "Dlaczego wirusy nazywamy obligatoryjnymi pasożytami?", a: "Nie mają własnego metabolizmu i namnażają się tylko w komórce gospodarza." },
      { cat: "Wirusy [R]", q: "Z czego zbudowany jest wirion?", a: "Z genomu (DNA lub RNA), białkowego kapsydu i – u części wirusów – osłonki lipidowej." },
      { cat: "Wirusy [R]", q: "Czym różni się cykl lityczny od lizogenicznego?", a: "W litycznym wirusy namnażają się i niszczą (lizują) komórkę, a w lizogenicznym DNA faga wbudowuje się w chromosom bakterii i replikuje razem z nim." },
      { cat: "Wirusy [R]", q: "Czym jest profag?", a: "To DNA bakteriofaga wbudowane w chromosom bakterii w cyklu lizogenicznym." },
      { cat: "Wirusy [R]", q: "Na czym polega odwrotna transkrypcja i gdzie występuje?", a: "Na syntezie DNA na matrycy RNA przez odwrotną transkryptazę; występuje u retrowirusów, np. HIV." },
      { cat: "Wirusy [R]", q: "Wymień etapy cyklu infekcyjnego wirusa zwierzęcego.", a: "Adsorpcja, wnikanie, replikacja genomu, translacja, składanie wirionów i uwolnienie." },
      { cat: "Klasyfikacja i drzewa filogenetyczne [R]", q: "Czym zajmuje się systematyka?", a: "Wyróżnianiem, nazywaniem i klasyfikowaniem grup organizmów (taksonów) zgodnie z ich pokrewieństwem ewolucyjnym." },
      { cat: "Klasyfikacja i drzewa filogenetyczne [R]", q: "Czym jest klad i grupa monofiletyczna?", a: "Grupą obejmującą wspólnego przodka i wszystkich jego potomków." },
      { cat: "Klasyfikacja i drzewa filogenetyczne [R]", q: "Czym różni się grupa parafiletyczna od polifiletycznej?", a: "Parafiletyczna ma wspólnego przodka, ale nie obejmuje wszystkich potomków; polifiletyczna łączy taksony z różnych linii, o podobieństwie wynikającym z konwergencji." },
      { cat: "Klasyfikacja i drzewa filogenetyczne [R]", q: "Czym jest synapomorfia?", a: "Wspólną cechą pochodną, odziedziczoną po wspólnym przodku przez co najmniej dwa taksony." },
      { cat: "Klasyfikacja i drzewa filogenetyczne [R]", q: "Czym różni się homologia od analogii?", a: "Homologia to podobieństwo wynikające ze wspólnego pochodzenia, a analogia (konwergencja) – z przystosowania do podobnych warunków, bez wspólnego pochodzenia." },
      { cat: "Klasyfikacja i drzewa filogenetyczne [R]", q: "Co przedstawia kladogram i co oznacza węzeł?", a: "Pokazuje kolejność rozdzielania się linii ewolucyjnych (pokrewieństwo, nie czas); węzeł to hipotetyczny wspólny przodek." },
      { cat: "Klasyfikacja i drzewa filogenetyczne [R]", q: "Do czego służy grupa zewnętrzna (outgrupa)?", a: "Do ukorzenienia drzewa – to takson najdalej spokrewniony z badanymi." }
    ]
  }
];
