export type CharacterGender = "girl" | "boy";
export type CharacterInfo = { id: string; name: string; color: string; hat: string; gender: CharacterGender; description: string };
export const CHARACTERS: CharacterInfo[] = [
  { id: "mody", name: "Mody", color: "#18D2B5", hat: "#F4C843", gender: "boy", description: "بطل السكة؛ سريع ومتوازن في كل جولة." },
  { id: "noor", name: "Noor", color: "#F278A6", hat: "#FFC1D5", gender: "girl", description: "عدّاءة مرحة بسترة وردية وخطوة واثقة." },
  { id: "zizo", name: "Zizo", color: "#5CB8FF", hat: "#FF8A4C", gender: "boy", description: "محب المغامرة؛ جاكيته التركواز يلمع على السكة." },
  { id: "lola", name: "Lola", color: "#BC83F5", hat: "#FFD34E", gender: "girl", description: "رياضية أنيقة بألوان بنفسجية وحذاء سريع." },
  { id: "bebo", name: "Bebo", color: "#71D76D", hat: "#F4775C", gender: "boy", description: "طاقة خضراء وحركة خفيفة بين المسارات." },
  { id: "farida", name: "Farida", color: "#FF9B51", hat: "#66DDC4", gender: "girl", description: "مغامِرة بألوان دافئة ولمسة تركواز مميزة." },
  { id: "hamza", name: "Hamza", color: "#F3D04F", hat: "#6383FF", gender: "boy", description: "عدّاء نشيط بستايل أزرق وأصفر جريء." },
  { id: "sama", name: "Sama", color: "#58C8E8", hat: "#FA77AD", gender: "girl", description: "سريعة وخفيفة؛ هودي سماوي ولمسات وردية." },
  { id: "yassin", name: "Yassin", color: "#E96868", hat: "#FFE080", gender: "boy", description: "ستايل أحمر رياضي يناسب تحديات السرعة." },
  { id: "malak", name: "Malak", color: "#8E74F2", hat: "#5CE0C1", gender: "girl", description: "ألوان بنفسجية ونعناعية وشخصية واثقة." },
  { id: "omar", name: "Omar", color: "#59C68B", hat: "#FFB746", gender: "boy", description: "مستكشف السكة بجاكيت أخضر ولمسات ذهبية." },
  { id: "jana", name: "Jana", color: "#E25DB3", hat: "#79E6FB", gender: "girl", description: "ضفائر رياضية وجاكيت فوشيا مليء بالحيوية." },
  { id: "adam", name: "Adam", color: "#347ED2", hat: "#F2D257", gender: "boy", description: "عدّاء أزرق يحب القفز وتحدي الحواجز." },
  { id: "maya", name: "Maya", color: "#E77C53", hat: "#A8F075", gender: "girl", description: "جاكيت مرجاني وحركة مرنة في المسارات." },
  { id: "karim", name: "Karim", color: "#A4C94F", hat: "#EF7AA3", gender: "boy", description: "قوي وخفيف؛ الأخضر والبرتقالي علامته." },
  { id: "yara", name: "Yara", color: "#E8A9D7", hat: "#7667E8", gender: "girl", description: "ستايل وردي وبنفسجي مع خطوة سريعة." },
  { id: "seif", name: "Seif", color: "#3DC9C4", hat: "#F47B51", gender: "boy", description: "مغامر بالتركواز والبرتقالي على طول الخط." },
  { id: "nada", name: "Nada", color: "#F06279", hat: "#77C4FF", gender: "girl", description: "ألوان مرحة وحركة رشيقة بين القطارات." },
  { id: "fady", name: "Fady", color: "#CA824E", hat: "#63DCC0", gender: "boy", description: "ستايل نحاسي عملي لعشاق الجري الطويل." },
  { id: "reem", name: "Reem", color: "#7388EF", hat: "#FFCA68", gender: "girl", description: "لمسات زرقاء وذهبية وشخصية مليئة بالحماس." },
] as const;
export const CHARACTER_PRICE = 1500;
