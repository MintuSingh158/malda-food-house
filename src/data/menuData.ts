export type MenuCategory =
  | "Soups"
  | "Tandoor"
  | "Starters"
  | "Noodles"
  | "Rice"
  | "Combos"
  | "Sizzlers"
  | "Indian"
  | "Ice Cream";

export type DietType = "veg" | "egg" | "non-veg";

export interface PortionPrice {
  label: string;
  price: number;
}

export interface MenuDish {
  id: string;
  slug: string;
  name: string;
  category: MenuCategory;
  subCategory: string;
  diet: DietType;
  price?: number;
  portions?: PortionPrice[];
  options?: string[];
  servingSize?: string;
  tag?: string;
  keywords?: string[];
  description: string;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  "Soups",
  "Tandoor",
  "Starters",
  "Noodles",
  "Rice",
  "Combos",
  "Sizzlers",
  "Indian",
  "Ice Cream",
];

export const CATEGORY_NOTES: Partial<Record<MenuCategory, string>> = {
  "Ice Cream": "Extra Scoops available at ₹35",
  Starters: "Selected starters are available in Dry or Gravy style at the same price",
};

interface RawDishInput {
  name: string;
  price?: number;
  portions?: PortionPrice[];
  options?: string[];
  servingSize?: string;
  tag?: string;
  diet?: DietType;
  keywords?: string[];
  description?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getProteinLabel(name: string, subCategory: string, diet: DietType): string {
  const n = name.toLowerCase();
  if (n.includes("prawns")) return "juicy prawns";
  if (n.includes("fish")) return "tender fish fillets";
  if (n.includes("mutton")) return "slow-braised mutton";
  if (n.includes("mixed")) return "chicken, prawns & egg";
  if (n.includes("double egg")) return "double scrambled egg";
  if (n.includes("egg") || diet === "egg") return "scrambled egg";
  if (n.includes("chicken")) return "tender chicken";
  if (n.includes("paneer")) return "soft paneer cubes";
  if (n.includes("mushroom")) return "fresh button mushrooms";
  if (n.includes("baby corn")) return "crisp baby corn";
  if (n.includes("potato")) return "golden crisp potatoes";
  if (subCategory.toLowerCase().includes("fish")) return "tender fish fillets";
  if (subCategory.toLowerCase().includes("prawns")) return "juicy prawns";
  if (subCategory.toLowerCase().includes("chicken")) return "tender chicken";
  if (subCategory.toLowerCase().includes("mutton")) return "slow-braised mutton";
  return "crisp seasonal veggies";
}

function generateDescription(
  category: MenuCategory,
  subCategory: string,
  name: string,
  diet: DietType
): string {
  const n = name.toLowerCase();
  const base = getProteinLabel(name, subCategory, diet);

  if (category === "Soups") {
    if (n.includes("sweet corn")) return `Creamy, mildly sweet broth with golden corn kernels and ${base}.`;
    if (n.includes("manchow")) return `Spicy dark soy-garlic broth with ${base}, garnished with crispy noodles.`;
    if (n.includes("hot & sour")) return `Bold tangy-spicy broth simmered with pepper, vinegar, and ${base}.`;
    if (n.includes("clear")) return `Light, comforting herb broth with finely chopped veggies and ${base}.`;
    if (n.includes("lemon coriander")) return `Zesty citrus broth infused with fresh coriander and ${base}.`;
    if (n.includes("tom yum")) return `Fragrant Thai-style hot and sour broth with lemongrass and ${base}.`;
    if (n.includes("shanghai")) return `Rich Indo-Chinese spiced broth loaded with aromatics and ${base}.`;
    if (n.includes("talumein")) return `Hearty thick broth simmered with fine noodles, veggies, and ${base}.`;
    if (n.includes("lung fung")) return `Velvety Cantonese-style egg-drop broth with ginger and ${base}.`;
    if (n.includes("coriander")) return `Fresh aromatic coriander broth delicately simmered with ${base}.`;
  }

  if (category === "Starters") {
    if (n.includes("fish & chips")) return "Golden batter-fried fish fillet served hot alongside crisp french fries.";
    if (n.includes("fish finger")) return "Crunchy breadcrumb-coated fish strips paired with golden finger chips.";
    if (n.includes("fish fry")) return "Spiced coastal-style marinated fish fillet, crisp outside and flaky inside.";
    if (n.includes("lollipop") && n.includes("crispy")) return "Extra-crunchy spiced chicken winglets glazed in tangy garlic-chilli dip.";
    if (n.includes("lollipop")) return "Frenched chicken winglets marinated in ginger-chilli batter and fried golden.";
    if (n.includes("drums")) return "Juicy marinated chicken drumsticks fried crisp and tossed in house seasoning.";
    if (n.includes("wings")) return "Tender chicken wings seared crisp with bold peppery wok glaze.";
    if (n.includes("boneless drum")) return "Succulent boneless drumstick bites coated in rich savory wok sauce.";
    if (n.includes("chicken 65")) return "Fiery South-Indian inspired crispy chicken tossed with curry leaves and garlic.";
    if (n.includes("popcorn")) return "Bite-sized crunchy golden chicken nuggets seasoned with spiced pepper dust.";
    if (n.includes("chicken finger")) return "Lightly breaded tender chicken strips fried crisp and served warm.";
    if (n.includes("crumbs")) return "Crispy crumb-coated chicken bites with a light savory crunch.";
    if (n.includes("pakoda")) return `Light spiced gram-flour batter fritters with ${base}, fried golden.`;
    if (n.includes("koliwada")) return `Crisp Mumbai-style coastal masala fry with ${base} and tangy spices.`;
    if (n.includes("golden fried")) return `Delicate batter-fried ${base} crisp to the bite with sweet chilli dip.`;
    if (n.includes("ball")) return `Crisp savory ${base} bites tossed in tangy garlic-soy glaze.`;
    if (n.includes("tangra")) return "Kolkata-style fiery chilli chicken seared in smoky soy, green chilli, and garlic.";
    if (n.includes("dragon")) return "Crisp chicken strips tossed with roasted cashews, red chillies, and sweet-spicy glaze.";
    if (n.includes("jungle")) return "Rustic high-flame chicken tossed with bold crushed herbs, chillies, and pepper.";
    if (n.includes("bangkok")) return "Sweet-tangy Thai-inspired crispy chicken finished with garlic and chilli flakes.";
    if (n.includes("crackling pepper")) return "Crunchy wok-tossed chicken coated in aromatic cracked black pepper.";
    if (n.includes("smooth coriander")) return "Tender chicken glazed in a vibrant, fresh green coriander-garlic sauce.";
    if (n.includes("oyster")) return "Savory glossy oyster-sauce toss with bell peppers, onions, and juicy chicken.";
    if (n.includes("black bean")) return "Bold fermented black-bean wok sauce coating tender chicken and peppers.";
    if (n.includes("manchurian")) return `Golden ${base} finished in classic tangy soy, ginger, and coriander sauce.`;
    if (n.includes("hong kong")) return `Crunchy peppers, cashew notes, and savory sweet-spicy sauce with ${base}.`;
    if (n.includes("honey chilli")) return `Crisp ${base} glazed in caramelized honey, red chilli flakes, and sesame.`;
    if (n.includes("honey lemon")) return `Lightly battered ${base} tossed in bright lemon zest and sweet honey glaze.`;
    if (n.includes("butter garlic")) return `Juicy ${base} sauteed in rich browned butter, toasted garlic, and herbs.`;
    if (n.includes("hot garlic")) return `Aromatic ${base} coated in fiery minced-garlic and red chilli reduction.`;
    if (n.includes("schezwan")) return `Smoky ${base} wok-tossed with bold house red-chilli Schezwan paste.`;
    if (n.includes("salt & pepper")) return `Crisp dry-tossed ${base} finished with cracked pepper, garlic, and scallions.`;
    if (n.includes("satay")) return `Skewered smoky ${base} glazed in nutty spiced satay sauce.`;
    if (n.includes("korean")) return "Sweet, smoky, and spicy Korean chilli-glazed crispy chicken bites.";
    if (n.includes("chilli")) return `Wok-seared ${base} with green chillies, crisp onions, peppers, and soy.`;
    if (n.includes("crispy baby corn")) return "Golden batter-crisped baby corn tossed with zesty garlic and spring onions.";
    if (n.includes("crispy chicken")) return "Lightly battered crispy chicken strips tossed in fiery tangy wok sauce.";
  }

  if (category === "Noodles") {
    if (n.includes("american choupsey")) return `Crispy fried noodle nest topped with sweet-tangy tomato sauce and ${base}.`;
    if (n.includes("chinese choupsey")) return `Golden crispy noodles layered under savory garlic-soy gravy and ${base}.`;
    if (n.includes("hakka")) return `Classic high-flame wok noodles tossed with crisp veggies, soy, and ${base}.`;
    if (n.includes("burnt garlic")) return `Smoky noodles infused with deeply toasted golden garlic and ${base}.`;
    if (n.includes("schezwan")) return `Fiery wok-seared noodles folded with house Schezwan chutney and ${base}.`;
    if (n.includes("hong kong")) return `Savory dark-soy noodles accented with bell peppers, gentle spice, and ${base}.`;
    if (n.includes("chilli garlic")) return `Bold spicy noodles punched up with crushed red chilli, garlic, and ${base}.`;
    if (n.includes("singapori")) return `Aromatic mildly spiced golden noodles tossed with veggies and ${base}.`;
  }

  if (category === "Rice") {
    if (n.includes("triple")) return `Spicy Schezwan fried rice paired with crispy noodles, gravy, and ${base}.`;
    if (n.includes("peking")) return `Sweet-savory wok fried rice tossed in smoky Peking glaze with ${base}.`;
    if (n.includes("korean")) return `Bold umami-rich wok fried rice with chilli-garlic notes and ${base}.`;
    if (n.includes("burnt garlic")) return `Fragrant wok rice layered with crisp browned garlic and ${base}.`;
    if (n.includes("chilli garlic")) return `Zesty spicy fried rice loaded with roasted garlic, chillies, and ${base}.`;
    if (n.includes("hong kong")) return `Savory peppered fried rice with bell peppers, soy aroma, and ${base}.`;
    if (n.includes("schezwan")) return `Smoky high-flame rice tossed with fiery red-chilli Schezwan paste and ${base}.`;
    if (n.includes("fried rice")) return `Fluffy long-grain rice tossed with soy, scallions, veggies, and ${base}.`;
  }

  if (category === "Combos") {
    return "Hearty single-plate meal pairing fresh wok-tossed rice or noodles with savory gravy.";
  }

  if (category === "Sizzlers") {
    return `Hot cast-iron platter of ${base}, aromatic rice, tossed veggies, fries, and bold house sauce.`;
  }

  if (category === "Indian") {
    if (n === "tea") return "Freshly brewed hot Indian milk chai with warm cardamom-ginger aroma.";
    if (n.includes("paratha")) return "Flaky multi-layered golden tawa bread brushed lightly with butter.";
    if (n.includes("steamed rice")) return "Soft, fluffy steamed long-grain rice to pair with curries and daal.";
    if (n.includes("jeera rice")) return "Aromatic basmati rice tempered with crackling roasted cumin seeds and ghee.";
    if (n.includes("peas pulao")) return "Fragrant mild basmati rice cooked with sweet green peas and whole spices.";
    if (n.includes("veg pulao")) return "Mildly spiced basmati rice studded with garden vegetables and herbs.";
    if (n.includes("bengali veg fried rice")) return "Aromatic sweet-spiced Bengali-style pulao tossed with carrots, peas, and raisins.";
    if (n === "pulao") return "Classic fragrant basmati rice gently cooked with whole spices and ghee.";
    if (n.includes("daal fry")) return "Slow-simmered yellow lentils finished with sauteed onion, tomato, and garlic.";
    if (n.includes("daal tadka")) return "Creamy spiced lentils topped with sizzling cumin, red chilli, and ghee tempering.";
    if (n.includes("kosha")) return `Slow-braised Bengali-style rich dry-spiced gravy with ${base}.`;
    if (n.includes("lababdar")) return `Velvety tomato-cashew masala gently spiced with cream, herbs, and ${base}.`;
    if (n.includes("kolhapuri")) return `Bold fiery Maharashtrian roasted-spice curry simmered with ${base}.`;
    if (n.includes("do pyaza")) return `Savory gravy cooked with caramelized and crunchy double onions plus ${base}.`;
    if (n.includes("butter masala")) return `Silky tomato-butter gravy finished with kasuri methi, cream, and ${base}.`;
    if (n.includes("makhanwala")) return "Rich creamy tomato-cashew butter gravy brimming with soft paneer cubes.";
    if (n.includes("hyderabadi")) return `Aromatic spiced herb-and-mint rich gravy slow-cooked with ${base}.`;
    if (n.includes("maratha")) return "Rich dark-roasted Kolhapuri-Malwani spiced gravy with tender mutton.";
    if (n.includes("kadhai")) return `Chunky bell-pepper and roasted coriander masala wok-cooked with ${base}.`;
    if (n.includes("matar paneer")) return "Classic homestyle tomato-onion gravy with green peas and soft paneer.";
    if (n.includes("mix veg")) return "Medley of seasonal garden vegetables simmered in savory spiced masala.";
    if (n.includes("paneer masala")) return "Soft cottage cheese cubes cooked in hearty spiced onion-tomato gravy.";
    if (n.includes("fish masala")) return "Tender fish steaks simmered in aromatic coastal onion-tomato masala.";
    if (n.includes("prawns masala")) return "Juicy prawns cooked slowly in rich tangy spiced Indian masala.";
  }

  if (category === "Ice Cream") {
    if (n.includes("pista kulfi")) return "Traditional dense creamy kulfi flavored with saffron and pistachios.";
    if (n.includes("malai masti")) return "Rich slow-reduced milk kulfi with smooth classic malai sweetness.";
    if (n.includes("butter scotch")) return "Creamy butterscotch scoop studded with crunchy golden caramel bits.";
    if (n.includes("volcano cone")) return "Choco-filled crisp waffle cone topped with rich swirling cream.";
    if (n.includes("funtastic candy")) return "Refreshing chilled sweet stick candy for a light dessert finish.";
    if (n.includes("belgium cone")) return "Decadent dark chocolate ice cream layered inside a crisp waffle cone.";
    if (n.includes("choco brownie")) return "Fudgy chocolate brownie chunks swirled into smooth gourmet ice cream.";
    if (n.includes("matka kulfi")) return "Classic kesar-cardamom malai kulfi chilled in an earthen pot.";
    if (n.includes("choco almond")) return "Velvety vanilla bar dipped in crunchy milk chocolate and roasted almonds.";
    if (n.includes("cookie disc")) return "Tall indulgent waffle cone packed with cookie-cream and choco crunch.";
    if (n.includes("mango bada")) return "Smooth Alphonso mango cream bar coated in crisp golden shell.";
    if (n.includes("rajbhog")) return "Royal saffron, cardamom, and dry-fruit infused festive ice cream cup.";
    if (n.includes("red velvet")) return "Creamy red-velvet dessert bar layered with crisp white choco coating.";
    if (n.includes("cassata")) return "Layered tri-flavor slice with sponge cake, creamy scoops, and nuts.";
  }

  return `Prepared fresh to order with ${base} and signature Malda Food House seasoning.`;
}

function buildGroup(
  category: MenuCategory,
  subCategory: string,
  defaultDiet: DietType,
  items: RawDishInput[],
  counter: { value: number },
  seenSlugs: Set<string>
): MenuDish[] {
  return items.map((item) => {
    const id = String(counter.value++).padStart(3, "0");
    const diet = item.diet ?? defaultDiet;
    const baseSlug = slugify(item.name);
    let slug = baseSlug;
    if (seenSlugs.has(slug)) {
      slug = `${baseSlug}-${slugify(category)}`;
    }
    if (seenSlugs.has(slug)) {
      slug = `${baseSlug}-${id}`;
    }
    seenSlugs.add(slug);

    return {
      id,
      slug,
      name: item.name,
      category,
      subCategory,
      diet,
      price: item.price,
      portions: item.portions,
      options: item.options,
      servingSize: item.servingSize,
      tag: item.tag,
      keywords: item.keywords,
      description:
        item.description ?? generateDescription(category, subCategory, item.name, diet),
    };
  });
}

function buildAllMenuItems(): MenuDish[] {
  const counter = { value: 1 };
  const seenSlugs = new Set<string>();

  return [
    // ================= SOUPS =================
    ...buildGroup("Soups", "Soups", "veg", [
      { name: "Veg Sweet Corn Soup", price: 109 },
      { name: "Veg Manchow Soup", price: 100, tag: "Popular" },
      { name: "Veg Hot & Sour Soup", price: 100 },
      { name: "Veg Clear Soup", price: 109 },
      { name: "Veg Lemon Coriander Soup", price: 109 },
      { name: "Veg Tom Yum Soup", price: 109, keywords: ["tomyum"] },
      { name: "Veg Shanghai Soup", price: 109, keywords: ["sangai", "shangai"] },
      { name: "Veg Talumein Soup", price: 109 },
    ], counter, seenSlugs),

    ...buildGroup("Soups", "Soups", "non-veg", [
      { name: "Chicken Sweet Corn Soup", price: 139 },
      { name: "Chicken Manchow Soup", price: 119, tag: "Popular" },
      { name: "Chicken Hot & Sour Soup", price: 119 },
      { name: "Chicken Clear Soup", price: 129 },
      { name: "Chicken Lemon Coriander Soup", price: 129 },
      { name: "Chicken Tom Yum Soup", price: 129, keywords: ["tomyum"] },
      { name: "Chicken Shanghai Soup", price: 129, keywords: ["sangai", "shangai"] },
      { name: "Chicken Talumein Soup", price: 129 },
      { name: "Chicken Lung Fung Soup", price: 129 },
      { name: "Prawns Coriander Soup", price: 159 },
    ], counter, seenSlugs),

    // ================= TANDOOR =================
    ...buildGroup("Tandoor", "Tandoori Kebabs", "non-veg", [
      {
        name: "Murgh Malai",
        price: 239,
        keywords: ["chicken malai", "chi malai"],
        description: "Creamy cashew-cardamom marinated Murgh charred soft over charcoal embers.",
      },
      {
        name: "Tandoori Murgh",
        portions: [
          { label: "Full", price: 389 },
          { label: "Half", price: 200 },
        ],
        tag: "Signature",
        keywords: ["tandoori chicken", "t. chicken"],
        description: "Classic bone-in Murgh steeped in spiced curd and roasted smoky in the clay tandoor.",
      },
      {
        name: "Murgh Tikka",
        price: 209,
        tag: "Popular",
        keywords: ["chicken tikka", "chi tikka"],
        description: "Juicy boneless Murgh cubes marinated in red chilli curd and roasted golden.",
      },
      {
        name: "Murgh Banjara",
        price: 239,
        keywords: ["chicken banjara", "chi banjara"],
        description: "Rustic herb-and-roasted-spice Murgh kebab with smoky charred edges.",
      },
      {
        name: "Murgh Rashila",
        price: 249,
        keywords: ["chicken rashila", "chi rashila", "rasila"],
        description: "Succulent spiced Murgh kebab basted in butter for a tender, juicy finish.",
      },
      {
        name: "Murgh Kashmiri",
        price: 249,
        keywords: ["chicken kashmiri", "chi kashmiri"],
        description: "Mildly sweet aromatic Murgh kebab infused with saffron notes and Kashmiri chilli.",
      },
      {
        name: "Murgh Lasuni",
        price: 249,
        keywords: ["chicken lasuni", "chi lasuni", "garlic"],
        description: "Roasted-garlic flavored tender Murgh skewers with smoky clay-oven aroma.",
      },
      {
        name: "Murgh Kalmi",
        price: 259,
        keywords: ["chicken kalmi", "chi kalmi"],
        description: "Richly spiced tender Murgh drumsticks slow-roasted in the clay tandoor.",
      },
      {
        name: "Murgh Pahadi",
        price: 259,
        keywords: ["chicken pahadi", "chi pahadi"],
        description: "Fresh mint, coriander, and green-chilli marinated Murgh roasted smoky.",
      },
      {
        name: "Murgh Reshmi",
        price: 239,
        keywords: ["chicken reshmi", "chi rasmi", "rasmi"],
        description: "Silky, melt-in-mouth cream-and-spice Murgh kebab finished with butter.",
      },
    ], counter, seenSlugs),

    ...buildGroup("Tandoor", "Tandoori Kebabs", "veg", [
      {
        name: "Paneer Tikka",
        price: 199,
        servingSize: "8 pcs",
        tag: "Popular",
        keywords: ["p. tikka"],
        description: "Charred cottage cheese cubes roasted with peppers and smoky tikka masala.",
      },
      {
        name: "Paneer Banjara",
        price: 229,
        servingSize: "8 pcs",
        keywords: ["p. banjara"],
        description: "Soft paneer cubes coated in rustic roasted-spice herb marinade.",
      },
      {
        name: "Paneer Malai",
        price: 229,
        servingSize: "8 pcs",
        keywords: ["p. malai"],
        description: "Delicate creamy cashew-and-cardamom paneer roasted gently in the tandoor.",
      },
      {
        name: "Sultani Mushroom",
        price: 289,
        servingSize: "8 pcs",
        tag: "Chef Special",
        keywords: ["mashroom", "mushroom"],
        description: "Plump button mushrooms marinated in rich royal spices and flame-roasted.",
      },
      {
        name: "Veg Platter",
        price: 349,
        servingSize: "8 pcs",
        tag: "Signature",
        keywords: ["veg plater", "plater"],
        description: "Assorted clay-oven veg kebab platter served hot with mint chutney.",
      },
    ], counter, seenSlugs),

    ...buildGroup("Tandoor", "Tandoor Breads", "veg", [
      {
        name: "Tandoori Roti",
        price: 15,
        keywords: ["t. roti"],
        description: "Classic whole-wheat flatbread baked crisp inside our hot clay tandoor.",
      },
      {
        name: "Butter Naan",
        price: 29,
        tag: "Popular",
        keywords: ["butter nun", "naan", "nun"],
        description: "Soft leavened tandoor flatbread brushed generously with melted butter.",
      },
      {
        name: "Lachha Paratha",
        price: 29,
        keywords: ["paratha"],
        description: "Flaky multi-layered golden tandoor paratha crisp outside and soft within.",
      },
      {
        name: "Garlic Naan",
        price: 54,
        keywords: ["garlic nun", "naan", "nun"],
        description: "Pillow-soft naan topped with toasted minced garlic, coriander, and butter.",
      },
      {
        name: "Onion Kulcha",
        price: 35,
        keywords: ["kulcha"],
        description: "Tandoor-baked flatbread stuffed with spiced chopped onions and herbs.",
      },
    ], counter, seenSlugs),

    // ================= STARTERS =================
    ...buildGroup("Starters", "Paneer & Veg", "veg", [
      { name: "Veg Manchurian", price: 179, options: ["Dry", "Gravy"], tag: "Popular" },
      { name: "Paneer Chilli", price: 209, options: ["Dry", "Gravy"], tag: "Popular" },
      { name: "Paneer Manchurian", price: 209, options: ["Dry", "Gravy"] },
      { name: "Paneer Hot Garlic Sauce", price: 209, options: ["Dry", "Gravy"] },
      { name: "Paneer Ball", price: 190 },
      { name: "Paneer Koliwada", price: 190, keywords: ["kaliwada"] },
      { name: "Butter Garlic Paneer", price: 229 },
      { name: "Honey Chilli Paneer", price: 229 },
      { name: "Honey Lemon Paneer", price: 229 },
      { name: "Paneer Schezwan Dry", price: 229 },
      { name: "Paneer Salt & Pepper Dry", price: 229 },
      { name: "Chilli Potato", price: 189 },
      { name: "Honey Chilli Potato", price: 199, tag: "Bestseller" },
      { name: "Veg Pakoda", price: 139 },
      { name: "Mushroom Manchurian Dry", price: 189 },
      { name: "Mushroom Satay", price: 219, keywords: ["sattay"] },
      { name: "Mushroom Schezwan Dry", price: 160 },
      { name: "Mushroom Hot Garlic Sauce", price: 199 },
      { name: "Crispy Baby Corn", price: 199, tag: "Popular" },
      { name: "Chilli Baby Corn", price: 199 },
      { name: "Baby Corn Manchurian", price: 199 },
      { name: "Honey Chilli Mushroom", price: 209 },
      { name: "Chilli Mushroom", price: 189 },
      { name: "Chilli Veg", price: 189 },
      { name: "Satay Paneer", price: 229, keywords: ["sattay"] },
    ], counter, seenSlugs),

    ...buildGroup("Starters", "Chicken", "non-veg", [
      { name: "Chicken Manchurian", price: 219, options: ["Dry", "Gravy"] },
      { name: "Chicken Chilli", price: 219, options: ["Dry", "Gravy"], tag: "Bestseller" },
      { name: "Satay Chicken", price: 229, keywords: ["sattay"] },
      { name: "Chicken Crumbs", price: 209 },
      { name: "Smooth Coriander Chicken", price: 249, keywords: ["smooch"] },
      { name: "Chicken Oyster", price: 249 },
      { name: "Chicken Black Bean", price: 249, keywords: ["blackbin"] },
      { name: "Chicken Crackling Pepper", price: 249, keywords: ["papper"] },
      { name: "Hong Kong Chicken", price: 239, options: ["Dry", "Gravy"], keywords: ["hongkong"] },
      { name: "Honey Chilli Chicken", price: 239 },
      { name: "Bangkok Chicken", price: 229 },
      { name: "Boneless Drum Chicken Sauce", price: 219, keywords: ["bunles"] },
      { name: "Chicken Lollipop", price: 219, servingSize: "6 pcs", tag: "Popular", keywords: ["lolipop", "6pises"] },
      { name: "Chicken Drums", price: 219, servingSize: "2 pcs", keywords: ["2pises"] },
      { name: "Chicken Salt & Pepper", price: 219, keywords: ["papper"] },
      { name: "Chicken 65", price: 239 },
      { name: "Chicken Pakoda", price: 180 },
      { name: "Chicken Wings", price: 230, servingSize: "4 pcs", keywords: ["4pises"] },
      { name: "Crispy Lollipop", price: 239, servingSize: "6 pcs", keywords: ["lolipop", "6pises"] },
      { name: "Korean Chicken", price: 249, keywords: ["korian"] },
      { name: "Butter Garlic Chicken", price: 239, tag: "Chef Special" },
      { name: "Dragon Chicken", price: 239, tag: "Signature" },
      { name: "Crispy Chicken", price: 219 },
      { name: "Chicken Popcorn", price: 209 },
      { name: "Chicken Finger", price: 209, keywords: ["fingar"] },
      { name: "Jungle Chicken", price: 239, keywords: ["jangle"] },
      { name: "Chicken Hot Garlic Sauce", price: 229, keywords: ["girlic"] },
      { name: "Chicken Schezwan Dry", price: 239 },
      { name: "Chicken Fried Ball", price: 219 },
      { name: "Honey Lemon Chicken", price: 239 },
      { name: "Chicken Koliwada", price: 190 },
      { name: "Tangra Style Chilli Chicken", price: 239, tag: "Signature" },
    ], counter, seenSlugs),

    ...buildGroup("Starters", "Fish", "non-veg", [
      { name: "Fish Fry", price: 129, servingSize: "1 pc", keywords: ["frie", "1pic"] },
      { name: "Fish & Chips", price: 209 },
      { name: "Fish Finger with Finger Chips", price: 249 },
      { name: "Chilli Fish", price: 259, options: ["Dry", "Gravy"] },
      { name: "Fish Manchurian", price: 259, options: ["Dry", "Gravy"] },
      { name: "Fish Hot Garlic", price: 279, options: ["Dry", "Gravy"], keywords: ["girlic"] },
      { name: "Fish Butter Garlic", price: 279 },
      { name: "Satay Fish", price: 289, keywords: ["sattay"] },
      { name: "Honey Chilli Fish", price: 279, tag: "Bestseller" },
      { name: "Fish Salt & Pepper", price: 259, keywords: ["papper"] },
      { name: "Fish Schezwan Dry", price: 279 },
      { name: "Fish Pakoda", price: 239 },
      { name: "Fish Koliwada", price: 259 },
      { name: "Honey Lemon Fish", price: 289 },
    ], counter, seenSlugs),

    ...buildGroup("Starters", "Prawns", "non-veg", [
      { name: "Prawns Chilli", price: 359, options: ["Dry", "Gravy"] },
      { name: "Prawns Manchurian", price: 359, options: ["Dry", "Gravy"] },
      { name: "Prawns Hot Garlic", price: 379, options: ["Dry", "Gravy"], keywords: ["girlic"] },
      { name: "Butter Garlic Prawns", price: 389, keywords: ["girlic"] },
      { name: "Honey Chilli Prawns", price: 389 },
      { name: "Satay Prawns", price: 389, keywords: ["sattay"] },
      { name: "Prawns Salt & Pepper", price: 389, keywords: ["papper"] },
      { name: "Prawns Schezwan Dry", price: 389 },
      { name: "Prawns Pakoda", price: 359 },
      { name: "Prawns Koliwada", price: 379 },
      { name: "Honey Lemon Prawns", price: 389 },
      { name: "Golden Fried Prawns", price: 359, tag: "Chef Special" },
    ], counter, seenSlugs),

    // ================= NOODLES =================
    ...buildGroup("Noodles", "Noodles", "veg", [
      { name: "Veg Hakka Noodles", price: 129, tag: "House Favorite" },
      { name: "Veg Burnt Garlic Noodles", price: 129 },
      { name: "Veg Schezwan Noodles", price: 129 },
      { name: "Veg Hong Kong Noodles", price: 129, keywords: ["hongkong"] },
      { name: "Veg Chilli Garlic Noodles", price: 129 },
      { name: "Veg Singapori Noodles", price: 129, keywords: ["singapore"] },
      { name: "Paneer Hakka Noodles", price: 129 },
      { name: "Veg Chinese Choupsey", price: 179, keywords: ["chopsuey"] },
      { name: "Veg American Choupsey", price: 179, keywords: ["chopsuey"] },
    ], counter, seenSlugs),

    ...buildGroup("Noodles", "Noodles", "egg", [
      { name: "Egg Hakka Noodles", price: 130 },
      { name: "Double Egg Hakka Noodles", price: 139, keywords: ["dobule"] },
      { name: "Egg Burnt Garlic Noodles", price: 139 },
      { name: "Egg Schezwan Noodles", price: 139 },
      { name: "Egg Hong Kong Noodles", price: 139, keywords: ["hongkong"] },
      { name: "Egg Chilli Garlic Noodles", price: 139 },
      { name: "Egg Singapori Noodles", price: 139, keywords: ["singapore"] },
    ], counter, seenSlugs),

    ...buildGroup("Noodles", "Noodles", "non-veg", [
      { name: "Chicken Hakka Noodles", price: 140, tag: "Popular" },
      { name: "Chicken Burnt Garlic Noodles", price: 149 },
      { name: "Chicken Schezwan Noodles", price: 149 },
      { name: "Chicken Hong Kong Noodles", price: 155, keywords: ["hongkong"] },
      { name: "Chicken Chilli Garlic Noodles", price: 155 },
      { name: "Chicken Singapori Noodles", price: 155, keywords: ["singapore"] },
      { name: "Chicken American Choupsey", price: 199, keywords: ["chopsuey"] },
      { name: "Mixed Hakka Noodles", price: 249, tag: "Signature" },
      { name: "Mixed Burnt Garlic Noodles", price: 249 },
      { name: "Mixed Schezwan Noodles", price: 249 },
      { name: "Mixed Hong Kong Noodles", price: 249, keywords: ["hongkong"] },
      { name: "Mixed Chilli Garlic Noodles", price: 249 },
      { name: "Mixed Singapori Noodles", price: 249, keywords: ["singapore"] },
    ], counter, seenSlugs),

    // ================= RICE =================
    ...buildGroup("Rice", "Rice", "veg", [
      { name: "Veg Fried Rice", price: 159 },
      { name: "Veg Schezwan Rice", price: 169, tag: "Popular" },
      { name: "Veg Burnt Garlic Rice", price: 169, keywords: ["bornt"] },
      { name: "Veg Chilli Garlic Rice", price: 169 },
      { name: "Veg Korean Rice", price: 169, keywords: ["korian"] },
      { name: "Veg Hong Kong Rice", price: 169, keywords: ["hongkong"] },
      { name: "Veg Triple Rice", price: 189, tag: "Chef Special" },
      { name: "Paneer Fried Rice", price: 189, keywords: ["panner"] },
    ], counter, seenSlugs),

    ...buildGroup("Rice", "Rice", "egg", [
      { name: "Egg Fried Rice", price: 169 },
      { name: "Egg Schezwan Rice", price: 179 },
      { name: "Egg Burnt Garlic Rice", price: 179, keywords: ["bornt"] },
      { name: "Egg Chilli Garlic Rice", price: 179 },
      { name: "Egg Korean Rice", price: 179, keywords: ["korian"] },
      { name: "Egg Hong Kong Rice", price: 179, keywords: ["hongkong"] },
    ], counter, seenSlugs),

    ...buildGroup("Rice", "Rice", "non-veg", [
      { name: "Chicken Fried Rice", price: 179 },
      { name: "Chicken Schezwan Rice", price: 189, tag: "Popular" },
      { name: "Chicken Burnt Garlic Rice", price: 189, keywords: ["bornt"] },
      { name: "Chicken Chilli Garlic Rice", price: 189 },
      { name: "Chicken Korean Rice", price: 189, keywords: ["korian"] },
      { name: "Chicken Hong Kong Rice", price: 189, keywords: ["hongkong"] },
      { name: "Chicken Triple Rice", price: 229, tag: "Chef Special" },
      { name: "Chicken Peking Rice", price: 219, keywords: ["pingking", "peking"] },
      { name: "Mixed Fried Rice", price: 229 },
      { name: "Mixed Schezwan Rice", price: 229 },
      { name: "Mixed Burnt Garlic Rice", price: 229, keywords: ["bornt"] },
      { name: "Mixed Chilli Garlic Rice", price: 229 },
      { name: "Mixed Korean Rice", price: 229, keywords: ["korian"] },
      { name: "Mixed Hong Kong Rice", price: 229, keywords: ["hongkong"] },
      { name: "Mixed Triple Rice", price: 249, tag: "Signature" },
      { name: "Mixed Peking Rice", price: 259, keywords: ["pingking", "peking"] },
    ], counter, seenSlugs),

    // ================= COMBOS =================
    ...buildGroup("Combos", "Combos", "veg", [
      {
        name: "Veg Hakka Noodles & Paneer Manchurian",
        price: 200,
        keywords: ["panner"],
        description: "Smoky veg hakka noodles served hot with tangy paneer manchurian.",
      },
      {
        name: "Veg Schezwan Noodles & Chilli Paneer",
        price: 210,
        keywords: ["panner"],
        description: "Fiery schezwan noodles paired with spicy wok-tossed chilli paneer.",
      },
      {
        name: "Veg Fried Rice & Veg Manchurian",
        price: 220,
        tag: "Popular",
        description: "Classic wok fried rice alongside crispy vegetable manchurian gravy.",
      },
      {
        name: "Veg Schezwan Rice & Paneer Schezwan",
        price: 230,
        keywords: ["panner"],
        description: "Bold house schezwan rice paired with fiery schezwan paneer cubes.",
      },
      {
        name: "Veg Fried Rice & Paneer Manchurian",
        price: 230,
        keywords: ["panner"],
        description: "Fluffy veg fried rice paired with savory soy-garlic paneer manchurian.",
      },
      {
        name: "Veg Fried Rice & Paneer Hot Garlic Sauce",
        price: 230,
        keywords: ["panner", "souce"],
        description: "Aromatic veg fried rice served with paneer in fiery hot garlic sauce.",
      },
      {
        name: "Paneer Fried Rice & Chilli Paneer",
        price: 230,
        keywords: ["panner"],
        description: "Generous paneer fried rice paired with crisp green-chilli paneer gravy.",
      },
    ], counter, seenSlugs),

    ...buildGroup("Combos", "Combos", "non-veg", [
      {
        name: "Veg Fried Rice & Chilli Chicken",
        price: 240,
        description: "Light veg fried rice paired with spicy wok-seared chilli chicken.",
      },
      {
        name: "Chicken Fried Rice & Chilli Chicken",
        price: 245,
        tag: "Bestseller",
        description: "Savory chicken fried rice served hot with classic chilli chicken gravy.",
      },
      {
        name: "Chicken Peking Fried Rice with Chicken Hot Garlic Sauce",
        price: 250,
        keywords: ["pingking"],
        description: "Smoky Peking chicken rice topped off with fiery hot garlic chicken.",
      },
      {
        name: "Chicken Schezwan Rice with Schezwan Chicken",
        price: 245,
        description: "Double-spice combo of fiery schezwan rice and tangy schezwan chicken.",
      },
      {
        name: "Chicken Fried Rice with Chicken Hot Garlic Sauce",
        price: 270,
        keywords: ["girlic", "sous"],
        description: "Fragrant chicken fried rice paired with rich roasted-garlic chicken sauce.",
      },
      {
        name: "Chicken Hakka Noodles with Chilli Chicken",
        price: 220,
        tag: "Popular",
        description: "Springy chicken hakka noodles served alongside bold chilli chicken.",
      },
      {
        name: "Mixed Fried Rice with Chilli Chicken",
        price: 310,
        tag: "Signature",
        description: "Loaded mixed fried rice paired with house favorite chilli chicken.",
      },
    ], counter, seenSlugs),

    // ================= SIZZLERS =================
    ...buildGroup("Sizzlers", "Sizzlers", "non-veg", [
      { name: "Chicken Sizzler", price: 279, diet: "non-veg", tag: "Popular" },
      { name: "Fish Sizzler", price: 339, diet: "non-veg" },
      { name: "Prawns Sizzler", price: 429, diet: "non-veg", tag: "Chef Special" },
      { name: "Paneer Sizzler", price: 269, diet: "veg" },
    ], counter, seenSlugs),

    // ================= INDIAN =================
    ...buildGroup("Indian", "Pulao, Rice & Bread", "veg", [
      { name: "Lachha Paratha", price: 29 },
      { name: "Steamed Rice", price: 70 },
      { name: "Jeera Rice", price: 90, keywords: ["jira"] },
      { name: "Pulao", price: 149 },
      { name: "Veg Pulao", price: 169 },
      { name: "Peas Pulao", price: 159, keywords: ["pess"] },
      { name: "Bengali Veg Fried Rice", price: 149, keywords: ["bangali"] },
    ], counter, seenSlugs),

    ...buildGroup("Indian", "Main Course", "veg", [
      { name: "Mix Veg", price: 159 },
      { name: "Paneer Masala", price: 169 },
      { name: "Paneer Butter Masala", price: 189, tag: "Popular" },
      { name: "Paneer Do Pyaza", price: 189 },
      { name: "Kadhai Paneer", price: 199 },
      { name: "Paneer Makhanwala", price: 210 },
      { name: "Matar Paneer", price: 199 },
    ], counter, seenSlugs),

    ...buildGroup("Indian", "Main Course", "non-veg", [
      { name: "Chicken Kosha", price: 199, servingSize: "4 pcs", tag: "House Favorite", keywords: ["4pic"] },
      { name: "Chicken Lababdar", price: 199, servingSize: "4 pcs", keywords: ["lababder", "4pic"] },
      { name: "Chicken Kolhapuri", price: 219, servingSize: "4 pcs", keywords: ["kolapuri", "4pic"] },
      { name: "Chicken Do Pyaza", price: 199, servingSize: "4 pcs", keywords: ["4pic"] },
      { name: "Chicken Butter Masala", price: 199, servingSize: "4 pcs", tag: "Popular", keywords: ["but masala", "4pic"] },
      { name: "Hyderabadi Chicken", price: 229, servingSize: "4 pcs", keywords: ["haydrabadi", "4pic"] },
      { name: "Kadhai Chicken", price: 219, servingSize: "4 pcs", keywords: ["4pic"] },
      { name: "Mutton Kosha", price: 489, servingSize: "4 pcs", tag: "Signature", keywords: ["4pices"] },
      { name: "Mutton Lababdar", price: 489, servingSize: "4 pcs", keywords: ["lababder", "4pices"] },
      { name: "Mutton Kolhapuri", price: 489, servingSize: "4 pcs", keywords: ["kolapuri", "4pices"] },
      { name: "Mutton Do Pyaza", price: 499, servingSize: "4 pcs", keywords: ["4pices"] },
      { name: "Mutton Maratha", price: 509, servingSize: "4 pcs", keywords: ["4pices"] },
      { name: "Hyderabadi Mutton", price: 519, servingSize: "4 pcs", keywords: ["haydrabadi", "4pices"] },
      { name: "Fish Kolhapuri", price: 299, servingSize: "4 pcs", keywords: ["kolapuri", "4pic"] },
      { name: "Fish Masala", price: 299, servingSize: "4 pcs", keywords: ["4pic"] },
      { name: "Prawns Masala", price: 449, servingSize: "6 pcs", keywords: ["6pic"] },
      { name: "Prawns Lababdar", price: 449, servingSize: "6 pcs", keywords: ["lababder", "6pic"] },
      { name: "Prawns Butter Masala", price: 449, servingSize: "6 pcs", keywords: ["but masala", "6pic"] },
    ], counter, seenSlugs),

    ...buildGroup("Indian", "Daal", "veg", [
      { name: "Daal Fry", price: 99, keywords: ["dal"] },
      { name: "Daal Tadka", price: 119, keywords: ["dal", "tarka"] },
    ], counter, seenSlugs),

    ...buildGroup("Indian", "Beverages", "veg", [
      { name: "Tea", price: 25, keywords: ["chai"] },
    ], counter, seenSlugs),

    // ================= ICE CREAM =================
    ...buildGroup("Ice Cream", "Ice Cream", "veg", [
      { name: "Shahi Pista Kulfi", price: 30, servingSize: "100 ml", keywords: ["coolfi"] },
      { name: "Malai Masti Kulfi", price: 30, servingSize: "100 ml", keywords: ["coolfi"] },
      { name: "Big T Royal Butter Scotch", price: 30, servingSize: "100 ml", keywords: ["scoth", "butterscotch"] },
      { name: "Volcano Cone", price: 40 },
      { name: "Funtastic Candy", price: 40, servingSize: "70 ml" },
      { name: "Belgium Cone", price: 50, keywords: ["belgiam", "belgian"] },
      { name: "Choco Brownie Gourmet Cup", price: 50, servingSize: "100 ml", keywords: ["browni", "grmt"] },
      { name: "Kesar Matka Kulfi", price: 60, servingSize: "100 ml", tag: "Popular", keywords: ["coolfi"] },
      { name: "Choco Almond Bada Bite", price: 50, keywords: ["almand"] },
      { name: "Cookie Disc Flingo Cone", price: 50, servingSize: "200 ml" },
      { name: "Mango Bada Bite", price: 50, servingSize: "100 ml" },
      { name: "Rajbhog Cup", price: 50, servingSize: "70 ml" },
      { name: "Red Velvet Bada Bite", price: 50, servingSize: "75 ml" },
      { name: "Cassata", price: 60, tag: "Classic", keywords: ["casatta"] },
    ], counter, seenSlugs),
  ];
}

export const MENU_ITEMS: MenuDish[] = buildAllMenuItems();

export function formatINR(amount: number): string {
  return `₹${amount}`;
}

export function matchesSearchQuery(dish: MenuDish, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const terms = q.split(/\s+/);
  const haystack = [
    dish.name,
    dish.description,
    dish.category,
    dish.subCategory,
    dish.diet === "egg" ? "egg" : dish.diet === "veg" ? "veg vegetarian" : "non-veg nonveg",
    dish.servingSize ?? "",
    dish.servingSize?.includes("pc") ? "piece pieces" : "",
    dish.options?.join(" ") ?? "",
    dish.keywords?.join(" ") ?? "",
    dish.portions?.map((p) => `${p.label} ${p.price}`).join(" ") ?? "",
    dish.price ? String(dish.price) : "",
  ]
    .join(" ")
    .toLowerCase();

  return terms.every((term) => haystack.includes(term));
}
