// Structured Kenyan location hierarchy used to seed County/Town rows.
// Towns are the ones named explicitly in the product spec, plus one
// representative town per remaining county so every county has coverage.
// Neighbourhoods are only listed for the major urban towns where they are
// well-documented and widely known — admins add the rest later via the
// admin UI rather than this file guessing at neighbourhood names.

export interface KenyaNeighbourhoodSeed {
  name: string;
}

export interface KenyaTownSeed {
  name: string;
  neighbourhoods?: KenyaNeighbourhoodSeed[];
}

export interface KenyaCountySeed {
  name: string;
  towns: KenyaTownSeed[];
}

export const KENYA_LOCATIONS: KenyaCountySeed[] = [
  {
    name: "Nairobi",
    towns: [
      {
        name: "Nairobi",
        neighbourhoods: [
          { name: "Westlands" },
          { name: "Kilimani" },
          { name: "Kileleshwa" },
          { name: "Lavington" },
          { name: "Eastleigh" },
          { name: "South B" },
          { name: "South C" },
          { name: "Langata" },
          { name: "Embakasi" },
          { name: "Kasarani" },
          { name: "Parklands" },
          { name: "Upper Hill" },
          { name: "Runda" },
          { name: "Gigiri" },
          { name: "Muthaiga" },
          { name: "Kawangware" },
          { name: "Dagoretti" },
          { name: "Umoja" },
          { name: "Buruburu" },
          { name: "Donholm" },
          { name: "Kibera" },
          { name: "Mathare" },
          { name: "Ngara" },
          { name: "Hurlingham" },
          { name: "Nairobi Central (CBD)" },
        ],
      },
      { name: "Karen" },
    ],
  },
  {
    name: "Mombasa",
    towns: [
      {
        name: "Mombasa",
        neighbourhoods: [
          { name: "Nyali" },
          { name: "Bamburi" },
          { name: "Kisauni" },
          { name: "Likoni" },
          { name: "Tudor" },
          { name: "Old Town (Mvita)" },
          { name: "Changamwe" },
          { name: "Shanzu" },
        ],
      },
    ],
  },
  {
    name: "Kisumu",
    towns: [
      {
        name: "Kisumu",
        neighbourhoods: [
          { name: "Milimani" },
          { name: "Mamboleo" },
          { name: "Nyalenda" },
          { name: "Kondele" },
          { name: "Manyatta" },
          { name: "Kibuye" },
        ],
      },
    ],
  },
  {
    name: "Nakuru",
    towns: [
      {
        name: "Nakuru",
        neighbourhoods: [
          { name: "Milimani" },
          { name: "Lanet" },
          { name: "Kaptembwo" },
          { name: "Section 58" },
          { name: "Shabab" },
          { name: "Bondeni" },
        ],
      },
      {
        name: "Naivasha",
        neighbourhoods: [{ name: "Karagita" }, { name: "Kihoto" }, { name: "Section 6" }],
      },
    ],
  },
  {
    name: "Uasin Gishu",
    towns: [
      {
        name: "Eldoret",
        neighbourhoods: [
          { name: "Kapsoya" },
          { name: "Langas" },
          { name: "Huruma" },
          { name: "Elgon View" },
          { name: "Pioneer" },
          { name: "West Indies" },
        ],
      },
    ],
  },
  {
    name: "Kiambu",
    towns: [
      {
        name: "Thika",
        neighbourhoods: [{ name: "Makongeni" }, { name: "Kiganjo" }, { name: "Section 9" }, { name: "Landless" }],
      },
      {
        name: "Ruiru",
        neighbourhoods: [{ name: "Kimbo" }, { name: "Membley" }, { name: "Gatongora" }],
      },
      { name: "Kiambu" },
    ],
  },
  {
    name: "Machakos",
    towns: [{ name: "Machakos" }, { name: "Athi River" }, { name: "Mlolongo" }],
  },
  {
    name: "Kajiado",
    towns: [
      {
        name: "Kitengela",
        neighbourhoods: [{ name: "Acacia" }, { name: "Noonkopir" }, { name: "Milimani" }],
      },
      { name: "Ngong" },
      { name: "Rongai" },
      { name: "Kajiado" },
    ],
  },
  { name: "Nyeri", towns: [{ name: "Nyeri" }] },
  { name: "Meru", towns: [{ name: "Meru" }] },
  { name: "Laikipia", towns: [{ name: "Nanyuki" }] },
  { name: "Embu", towns: [{ name: "Embu" }] },
  { name: "Kirinyaga", towns: [{ name: "Kerugoya" }] },
  { name: "Kakamega", towns: [{ name: "Kakamega" }] },
  { name: "Bungoma", towns: [{ name: "Bungoma" }, { name: "Webuye" }] },
  { name: "Kisii", towns: [{ name: "Kisii" }] },
  { name: "Nyamira", towns: [{ name: "Nyamira" }] },
  { name: "Homa Bay", towns: [{ name: "Homa Bay" }] },
  { name: "Migori", towns: [{ name: "Migori" }] },
  { name: "Siaya", towns: [{ name: "Siaya" }] },
  { name: "Busia", towns: [{ name: "Busia" }] },
  { name: "Vihiga", towns: [{ name: "Vihiga" }] },
  { name: "Trans Nzoia", towns: [{ name: "Kitale" }] },
  { name: "Kilifi", towns: [{ name: "Malindi" }, { name: "Kilifi" }] },
  { name: "Kwale", towns: [{ name: "Diani" }, { name: "Ukunda" }] },
  { name: "Lamu", towns: [{ name: "Lamu" }] },
  { name: "Garissa", towns: [{ name: "Garissa" }] },
  { name: "Isiolo", towns: [{ name: "Isiolo" }] },
  { name: "Marsabit", towns: [{ name: "Marsabit" }] },
  { name: "Wajir", towns: [{ name: "Wajir" }] },
  { name: "Mandera", towns: [{ name: "Mandera" }] },
  { name: "Turkana", towns: [{ name: "Lodwar" }] },
  { name: "West Pokot", towns: [{ name: "Kapenguria" }] },
  { name: "Narok", towns: [{ name: "Narok" }] },
  { name: "Bomet", towns: [{ name: "Bomet" }] },
  { name: "Kericho", towns: [{ name: "Kericho" }] },
  { name: "Taita-Taveta", towns: [{ name: "Voi" }, { name: "Taveta" }] },
  { name: "Tana River", towns: [{ name: "Hola" }] },
  { name: "Tharaka-Nithi", towns: [{ name: "Chuka" }] },
  { name: "Kitui", towns: [{ name: "Kitui" }] },
  { name: "Makueni", towns: [{ name: "Wote" }] },
  { name: "Nyandarua", towns: [{ name: "Ol Kalou" }] },
  { name: "Murang'a", towns: [{ name: "Murang'a" }] },
  { name: "Samburu", towns: [{ name: "Maralal" }] },
  { name: "Elgeyo-Marakwet", towns: [{ name: "Iten" }] },
  { name: "Nandi", towns: [{ name: "Kapsabet" }] },
  { name: "Baringo", towns: [{ name: "Kabarnet" }] },
];
