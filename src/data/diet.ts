import { Droplet, Heart, Leaf, Package } from 'lucide-vue-next'
import type { DietMeal, DietMealId, EssentialsGroup, Macros, MealCategory, PlanRecipe } from '../types'

// NOTE(LuizFerK): Body recomposition plan. Daily target is a mild deficit over a ~2,800–2,950 kcal TDEE.
export const dietProfile = {
  height: '1,92 m',
  weight: '86 kg',
  age: '23 anos',
  goal: 'Recomposição corporal',
  summary:
    'Ganhar massa magra reduzindo gordura aos poucos, com um déficit leve e constante. Barriga e lombar costumam ser as últimas regiões a secar: o que resolve é consistência.'
}

export const dietMeals: DietMeal[] = [
  { id: 'cafe', name: 'Café da manhã', when: 'Logo ao acordar', kcal: 450, protein: 25, carbs: 45, fat: 15 },
  { id: 'almoco', name: 'Almoço', when: 'Meio do dia', kcal: 750, protein: 50, carbs: 90, fat: 20 },
  { id: 'lanche', name: 'Lanche', tag: 'Pré-treino', when: '1h30 a 2h antes do treino', kcal: 550, protein: 35, carbs: 70, fat: 15 },
  { id: 'jantar', name: 'Jantar', tag: 'Pós-treino', when: 'Depois do treino', kcal: 700, protein: 60, carbs: 80, fat: 20 }
]

export function sumMacros(items: Macros[]): Macros {
  return items.reduce(
    (sum, item) => ({
      kcal: sum.kcal + item.kcal,
      protein: sum.protein + item.protein,
      carbs: sum.carbs + item.carbs,
      fat: sum.fat + item.fat
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )
}

// The daily goal is the sum of the meals, so changing a meal can never leave the progress bars short of 100%
export const dietTargets = {
  ...sumMacros(dietMeals),
  fiber: '30 a 35 g',
  bmr: 1930,
  tdee: '2.800 a 2.950',
  kcalRange: '2.400 a 2.500'
}

export const waterGoalMl = 2000
export const waterStepMl = 250

interface Portion {
  meat: string
  side: string
  oil: string
  calories: number
  protein: number
}

const plan = (recipe: Omit<PlanRecipe, 'fromPlan'>): PlanRecipe => ({ ...recipe, fromPlan: true })

// Lunch and dinner share the same dishes and differ only in portions. Portions are calibrated
// (TACO/USDA raw values) so each one reaches its meal's protein target; dinner gets more meat, less rice.
function sobrecoxa(category: MealCategory, portion: Portion): PlanRecipe {
  return plan({
    id: `plan-${category === 'Janta' ? 'jantar' : 'almoco'}-sobrecoxa`,
    title: 'Sobrecoxa suculenta com brócolis e legumes',
    category,
    calories: portion.calories,
    protein: portion.protein,
    ingredients: [
      { quantity: portion.meat, name: 'Sobrecoxa desossada sem pele (crua)' },
      { quantity: portion.side, name: 'Arroz cozido (ou batata)' },
      { quantity: '1 xícara', name: 'Brócolis em floretes' },
      { quantity: '1/2', name: 'Cebola em pétalas' },
      { quantity: '1/2', name: 'Pimentão em tiras' },
      { quantity: portion.oil, name: 'Azeite' },
      { quantity: 'a gosto', name: 'Alho, páprica defumada, sal e pimenta' }
    ],
    steps: [
      'Tempere a sobrecoxa com alho, páprica, sal e pimenta',
      'Doure bem na frigideira tampada, ou leve à airfryer a 200 °C por 18 a 20 minutos, virando na metade',
      'Na mesma frigideira, refogue a cebola, o pimentão e o brócolis com uma pitada de sal e 2 colheres de água',
      'Tampe por 3 a 4 minutos para os legumes ficarem al dente e sirva com o arroz'
    ]
  })
}

function carneMoida(category: MealCategory, portion: Portion): PlanRecipe {
  return plan({
    id: `plan-${category === 'Janta' ? 'jantar' : 'almoco'}-carne`,
    title: 'Carne moída cremosa com abobrinha e tomate',
    category,
    calories: portion.calories,
    protein: portion.protein,
    ingredients: [
      { quantity: portion.meat, name: 'Carne moída magra, patinho ou acém limpo (crua)' },
      { quantity: portion.side, name: 'Arroz cozido (ou macarrão)' },
      { quantity: '1/2', name: 'Abobrinha em cubinhos' },
      { quantity: '1', name: 'Tomate picado' },
      { quantity: '1/2', name: 'Cebola picada' },
      { quantity: '1/4', name: 'Pimentão picado' },
      { quantity: portion.oil, name: 'Azeite' },
      { quantity: 'a gosto', name: 'Alho, páprica, sal, pimenta e cheiro-verde' }
    ],
    steps: [
      'Refogue a cebola, o alho e o pimentão no azeite',
      'Adicione a carne moída e frite bem até dourar e secar a água',
      'Acrescente o tomate, a abobrinha, a páprica, o sal e a pimenta',
      'Tampe em fogo baixo por 5 a 7 minutos, até a abobrinha cozinhar e o tomate virar um molho encorpado',
      'Finalize com cheiro-verde e sirva com o arroz. Reaquece muito bem no dia seguinte'
    ]
  })
}

function frango(category: MealCategory, portion: Portion): PlanRecipe {
  return plan({
    id: `plan-${category === 'Janta' ? 'jantar' : 'almoco'}-frango`,
    title: 'Frigideira única de frango com pimentão e tomate',
    category,
    calories: portion.calories,
    protein: portion.protein,
    ingredients: [
      { quantity: portion.meat, name: 'Peito de frango em cubos (cru)' },
      { quantity: portion.side, name: 'Arroz cozido ou batata assada' },
      { quantity: '1/2', name: 'Pimentão' },
      { quantity: '1/2', name: 'Cebola' },
      { quantity: '1', name: 'Tomate picado' },
      { quantity: portion.oil, name: 'Azeite' },
      { quantity: 'a gosto', name: 'Alho, sal, pimenta e orégano ou cominho' }
    ],
    steps: [
      'Sele o frango bem temperado em fogo alto até dourar e reserve',
      'Na mesma panela, junte a cebola, o pimentão e o tomate, raspando o fundo para pegar o sabor',
      'Volte o frango, misture por 2 minutos em fogo baixo e sirva com o arroz'
    ]
  })
}

const cafeOvos = plan({
  id: 'plan-cafe-ovos',
  title: 'Ovos mexidos turbinados com pão na chapa',
  category: 'Café da manhã',
  calories: 460,
  protein: 27,
  ingredients: [
    { quantity: '3', name: 'Ovos inteiros' },
    { quantity: '2 fatias', name: 'Pão integral (50 g)' },
    { quantity: '1/2', name: 'Tomate picado' },
    { quantity: '1/4', name: 'Cebola picada' },
    { quantity: '1 col. chá', name: 'Azeite' },
    { quantity: '1', name: 'Banana pequena ou maçã' },
    { quantity: 'a gosto', name: 'Sal, pimenta-do-reino e orégano' }
  ],
  steps: [
    'Refogue a cebola e o tomate no azeite até murcharem levemente',
    'Junte os ovos batidos com sal, pimenta e orégano e mexa em fogo baixo até ficarem cremosos',
    'Sirva com o pão tostado na frigideira e a fruta'
  ]
})

const cafeOmelete = plan({
  id: 'plan-cafe-omelete',
  title: 'Omelete rápida de abobrinha',
  category: 'Café da manhã',
  calories: 440,
  protein: 30,
  ingredients: [
    { quantity: '3', name: 'Ovos inteiros' },
    { quantity: '1/2', name: 'Abobrinha pequena ralada' },
    { quantity: '1 fatia', name: 'Queijo muçarela ou prato (20 g)' },
    { quantity: 'a gosto', name: 'Cebola picada' },
    { quantity: '2 fatias', name: 'Pão integral (50 g)' },
    { quantity: 'a gosto', name: 'Sal e temperos' }
  ],
  steps: [
    'Misture os ovos com a abobrinha ralada, a cebola e os temperos',
    'Despeje em frigideira antiaderente untada e coloque o queijo por cima',
    'Dobre quando firmar e acompanhe com o pão tostado'
  ]
})

const shake = plan({
  id: 'plan-shake',
  title: 'Shake pré-treino completo',
  category: 'Refeição líquida',
  calories: 560,
  protein: 40,
  ingredients: [
    { quantity: '30 g', name: 'Whey protein (1 scoop)' },
    { quantity: '5 g', name: 'Creatina' },
    { quantity: '40 g', name: 'Aveia em flocos' },
    { quantity: '10 g', name: 'Chia (1 col. sopa)' },
    { quantity: '250 ml', name: 'Leite' },
    { quantity: '1', name: 'Banana madura (ou 1 col. sopa de achocolatado)' }
  ],
  steps: [
    'Bata tudo no liquidificador até ficar homogêneo',
    'Tome 1h30 a 2h antes do treino para ter energia sem pesar no estômago'
  ]
})

const almoco = {
  sobrecoxa: sobrecoxa('Almoço', { meat: '240 g', side: '230 g', oil: '1 col. chá', calories: 750, protein: 52 }),
  carne: carneMoida('Almoço', { meat: '210 g', side: '280 g', oil: '1 col. chá', calories: 750, protein: 56 }),
  // Leanest of the three, so it takes more rice and oil to reach the lunch calories
  frango: frango('Almoço', { meat: '210 g', side: '300 g', oil: '1 col. sopa', calories: 760, protein: 55 })
}

const jantar = {
  sobrecoxa: sobrecoxa('Janta', { meat: '300 g', side: '120 g', oil: '1 col. chá', calories: 700, protein: 60 }),
  carne: carneMoida('Janta', { meat: '260 g', side: '180 g', oil: '1 col. chá', calories: 690, protein: 64 }),
  frango: frango('Janta', { meat: '250 g', side: '230 g', oil: '1 col. chá', calories: 680, protein: 62 })
}

// Extra options that fit the same meal targets, plus sweets that fit the daily budget.
// Macros are per portion as written (TACO/USDA raw values, whey as ~24 g protein per 30 g scoop).
const panqueca = plan({
  id: 'plan-cafe-panqueca',
  title: 'Panqueca proteica de banana e aveia',
  category: 'Café da manhã',
  calories: 410,
  protein: 30,
  ingredients: [
    { quantity: '1', name: 'Banana madura' },
    { quantity: '2', name: 'Ovos inteiros' },
    { quantity: '30 g', name: 'Aveia em flocos' },
    { quantity: '15 g', name: 'Whey protein (meio scoop)' },
    { quantity: 'a gosto', name: 'Canela' }
  ],
  steps: [
    'Amasse a banana e misture com os ovos, a aveia, o whey e a canela até formar uma massa grossa',
    'Aqueça uma frigideira antiaderente untada em fogo baixo',
    'Despeje porções pequenas e vire quando aparecerem bolhas na superfície, cerca de 2 minutos de cada lado'
  ]
})

const tapioca = plan({
  id: 'plan-cafe-tapioca',
  title: 'Tapioca recheada com ovos e queijo',
  category: 'Café da manhã',
  calories: 450,
  protein: 26,
  ingredients: [
    { quantity: '60 g', name: 'Goma de tapioca hidratada' },
    { quantity: '3', name: 'Ovos inteiros' },
    { quantity: '30 g', name: 'Queijo muçarela' },
    { quantity: '1/2', name: 'Tomate picado' },
    { quantity: 'a gosto', name: 'Sal, orégano e pimenta' }
  ],
  steps: [
    'Espalhe a goma peneirada na frigideira seca em fogo médio até firmar, cerca de 1 minuto de cada lado',
    'Faça os ovos mexidos com o tomate, o sal e o orégano',
    'Recheie a tapioca com os ovos e o queijo, dobre e deixe mais 1 minuto para o queijo derreter'
  ]
})

const bowlPreTreino = plan({
  id: 'plan-lanche-bowl',
  title: 'Bowl pré-treino de iogurte, whey e aveia',
  category: 'Lanche da tarde',
  calories: 560,
  protein: 42,
  ingredients: [
    { quantity: '170 g', name: 'Iogurte natural integral' },
    { quantity: '30 g', name: 'Whey protein (1 scoop)' },
    { quantity: '40 g', name: 'Aveia em flocos' },
    { quantity: '1', name: 'Banana em rodelas' },
    { quantity: '10 g', name: 'Chia (1 col. sopa)' },
    { quantity: '10 g', name: 'Pasta de amendoim (1 col. chá cheia)' }
  ],
  steps: [
    'Misture o whey no iogurte até ficar cremoso',
    'Junte a aveia e a chia e deixe descansar 5 minutos para hidratar',
    'Cubra com a banana e a pasta de amendoim. Coma 1h30 a 2h antes do treino, como o shake'
  ]
})

const escondidinho = plan({
  id: 'plan-almoco-escondidinho',
  title: 'Escondidinho de carne moída com purê de batata',
  category: 'Almoço',
  calories: 740,
  protein: 58,
  ingredients: [
    { quantity: '200 g', name: 'Carne moída magra, patinho (crua)' },
    { quantity: '450 g', name: 'Batata' },
    { quantity: '50 ml', name: 'Leite' },
    { quantity: '30 g', name: 'Queijo muçarela ralado' },
    { quantity: '1 col. sopa', name: 'Azeite' },
    { quantity: '1/2', name: 'Cebola picada' },
    { quantity: '1', name: 'Tomate picado' },
    { quantity: 'a gosto', name: 'Alho, sal, pimenta e cheiro-verde' }
  ],
  steps: [
    'Cozinhe a batata em água com sal até ficar macia e amasse com o leite e metade do azeite',
    'Refogue a cebola e o alho no restante do azeite, junte a carne e frite até secar',
    'Acrescente o tomate e cozinhe 5 minutos até formar um molho',
    'Monte num refratário: carne embaixo, purê por cima e o queijo',
    'Leve ao forno ou à airfryer a 200 °C por 10 a 15 minutos para gratinar. Rende bem como marmita'
  ]
})

const mousse = plan({
  id: 'plan-doce-mousse',
  title: 'Mousse proteico de chocolate com ovo cozido',
  category: 'Doces',
  calories: 320,
  protein: 40,
  ingredients: [
    { quantity: '2', name: 'Ovos cozidos' },
    { quantity: '30 g', name: 'Whey protein de chocolate (1 scoop)' },
    { quantity: '10 g', name: 'Cacau em pó (1 col. sopa cheia)' },
    { quantity: '50 ml', name: 'Leite' },
    { quantity: '1 col. chá', name: 'Essência de baunilha' },
    { quantity: 'a gosto', name: 'Adoçante' }
  ],
  steps: [
    'Cozinhe os ovos por 10 minutos, esfrie em água gelada e descasque',
    'Bata os ovos com o whey, o cacau, o leite e a baunilha no liquidificador ou mixer até ficar totalmente liso',
    'Prove e ajuste o adoçante. Se ficar grosso demais, junte mais um fio de leite',
    'Distribua em potinhos e leve à geladeira por pelo menos 2 horas para firmar'
  ]
})

const brigadeiro = plan({
  id: 'plan-doce-brigadeiro',
  title: 'Brigadeiro de whey sem fogo',
  category: 'Doces',
  calories: 200,
  protein: 29,
  ingredients: [
    { quantity: '30 g', name: 'Whey protein de chocolate (1 scoop)' },
    { quantity: '8 g', name: 'Cacau em pó (1 col. sopa)' },
    { quantity: '10 g', name: 'Leite em pó (1 col. sopa)' },
    { quantity: '20 ml', name: 'Leite, aos poucos' },
    { quantity: 'a gosto', name: 'Cacau em pó para enrolar' }
  ],
  steps: [
    'Misture o whey, o cacau e o leite em pó',
    'Junte o leite colher a colher até virar uma massa que desgruda do pote',
    'Enrole bolinhas, passe no cacau e leve à geladeira por 30 minutos'
  ]
})

const boloCaneca = plan({
  id: 'plan-doce-bolo-caneca',
  title: 'Bolo de caneca proteico de chocolate',
  category: 'Doces',
  calories: 290,
  protein: 35,
  ingredients: [
    { quantity: '1', name: 'Ovo' },
    { quantity: '30 g', name: 'Whey protein de chocolate (1 scoop)' },
    { quantity: '8 g', name: 'Cacau em pó (1 col. sopa)' },
    { quantity: '15 g', name: 'Aveia em flocos (1 col. sopa)' },
    { quantity: '30 ml', name: 'Leite (2 col. sopa)' },
    { quantity: '1/2 col. chá', name: 'Fermento em pó' }
  ],
  steps: [
    'Misture tudo numa caneca grande com um garfo até não sobrar grumos',
    'Leve ao micro-ondas por 1 minuto e 30 segundos. Se o centro ainda estiver mole, mais 15 segundos',
    'Espere 1 minuto antes de comer. Passou do ponto, o whey resseca'
  ]
})

const sorveteBanana = plan({
  id: 'plan-doce-sorvete',
  title: 'Sorvete de banana com whey',
  category: 'Doces',
  calories: 240,
  protein: 27,
  ingredients: [
    { quantity: '1', name: 'Banana congelada em rodelas' },
    { quantity: '30 g', name: 'Whey protein de baunilha (1 scoop)' },
    { quantity: '50 ml', name: 'Leite' },
    { quantity: 'a gosto', name: 'Canela ou cacau em pó' }
  ],
  steps: [
    'Congele a banana em rodelas por pelo menos 4 horas',
    'Bata no processador ou liquidificador com o whey e o leite, raspando as laterais, até ficar cremoso',
    'Sirva na hora como sorvete cremoso, ou congele mais 30 minutos para firmar'
  ]
})

const iogurteMorango = plan({
  id: 'plan-doce-iogurte',
  title: 'Copo de iogurte proteico com morango',
  category: 'Doces',
  calories: 160,
  protein: 20,
  ingredients: [
    { quantity: '170 g', name: 'Iogurte natural desnatado' },
    { quantity: '15 g', name: 'Whey protein (meio scoop)' },
    { quantity: '100 g', name: 'Morangos picados' }
  ],
  steps: [
    'Misture o whey no iogurte até ficar liso',
    'Monte em camadas com os morangos. Fica melhor depois de 30 minutos na geladeira'
  ]
})

const pudimChia = plan({
  id: 'plan-doce-pudim-chia',
  title: 'Pudim de chia com cacau',
  category: 'Doces',
  calories: 190,
  protein: 11,
  ingredients: [
    { quantity: '200 ml', name: 'Leite desnatado' },
    { quantity: '20 g', name: 'Chia (2 col. sopa)' },
    { quantity: '8 g', name: 'Cacau em pó (1 col. sopa)' },
    { quantity: '1/2 col. chá', name: 'Essência de baunilha' },
    { quantity: 'a gosto', name: 'Adoçante' }
  ],
  steps: [
    'Misture o leite com o cacau, a baunilha e o adoçante até dissolver',
    'Junte a chia, mexa bem e espere 5 minutos. Mexa de novo para não empelotar',
    'Leve à geladeira por pelo menos 3 horas, ou de um dia para o outro'
  ]
})

const morangoChocolate = plan({
  id: 'plan-doce-morango-chocolate',
  title: 'Morangos com chocolate amargo derretido',
  category: 'Doces',
  calories: 135,
  protein: 2,
  ingredients: [
    { quantity: '150 g', name: 'Morangos' },
    { quantity: '15 g', name: 'Chocolate 70% cacau (3 quadradinhos)' }
  ],
  steps: [
    'Derreta o chocolate no micro-ondas em intervalos de 20 segundos, mexendo entre eles',
    'Mergulhe ou regue os morangos e leve 10 minutos à geladeira para firmar'
  ]
})

const bananaAssada = plan({
  id: 'plan-doce-banana-assada',
  title: 'Banana assada com canela e chocolate',
  category: 'Doces',
  calories: 150,
  protein: 2,
  ingredients: [
    { quantity: '1', name: 'Banana madura' },
    { quantity: '10 g', name: 'Chocolate 70% cacau (2 quadradinhos)' },
    { quantity: 'a gosto', name: 'Canela' }
  ],
  steps: [
    'Corte a banana ao meio no comprido, com casca',
    'Polvilhe canela e coloque o chocolate picado por cima',
    'Leve à airfryer ou ao forno a 200 °C por 8 a 10 minutos, até a banana amolecer e o chocolate derreter'
  ]
})

const macaAssada = plan({
  id: 'plan-doce-maca-assada',
  title: 'Maçã assada com canela e iogurte',
  category: 'Doces',
  calories: 170,
  protein: 6,
  ingredients: [
    { quantity: '1', name: 'Maçã' },
    { quantity: '100 g', name: 'Iogurte natural' },
    { quantity: '10 g', name: 'Aveia em flocos (1 col. sopa)' },
    { quantity: 'a gosto', name: 'Canela' }
  ],
  steps: [
    'Corte a maçã em cubos, polvilhe canela e leve à airfryer a 180 °C por 10 minutos, ou ao micro-ondas por 3 minutos tampada',
    'Sirva morna sobre o iogurte e finalize com a aveia e mais canela'
  ]
})

export const planRecipes: PlanRecipe[] = [
  cafeOvos,
  cafeOmelete,
  panqueca,
  tapioca,
  shake,
  bowlPreTreino,
  ...Object.values(almoco),
  escondidinho,
  ...Object.values(jantar),
  mousse,
  brigadeiro,
  boloCaneca,
  sorveteBanana,
  iogurteMorango,
  pudimChia,
  morangoChocolate,
  bananaAssada,
  macaAssada
]

// Rotates through the plan's options so the suggestion changes every day.
// Dinner lists the same dishes in a shifted order, so it never repeats the lunch protein.
const suggestionPool: Record<DietMealId, PlanRecipe[]> = {
  cafe: [cafeOvos, panqueca, cafeOmelete, tapioca],
  almoco: [almoco.sobrecoxa, almoco.carne, almoco.frango, escondidinho],
  lanche: [shake, bowlPreTreino],
  jantar: [jantar.carne, jantar.frango, jantar.sobrecoxa]
}

export function suggestedRecipe(mealId: DietMealId, dayIndex: number): PlanRecipe {
  const pool = suggestionPool[mealId]
  return pool[dayIndex % pool.length]!
}

export const busyDayRules = [
  { title: 'Proteína', text: 'frango grelhado ou carne moída magra. Evite empanados e opções muito gordurosas.' },
  { title: 'Extras', text: 'farofa, maionese ou batata frita, peça sem ou pela metade.' },
  { title: 'Vegetais', text: 'prefira as que vêm com salada, brócolis, abobrinha ou tomate.' },
  { title: 'Carbo', text: 'uma porção normal de arroz (e feijão) já fecha os ~90 g do almoço.' }
]

export const dietTips = [
  { title: 'Hidratação', icon: Droplet, color: '#8CA9FF', text: 'Comece com 2 L por dia e suba aos poucos até 3 L. Com 30 a 35 g de fibra, a água faz diferença.' },
  { title: 'Temperos à vontade', icon: Leaf, color: '#A3DC9A', text: 'Alho, cebola, páprica defumada, pimenta, limão, orégano e cheiro-verde não somam calorias.' },
  { title: 'Sobras inteligentes', icon: Package, color: '#F6C177', text: 'Faça o dobro de frango ou carne moída e guarde em pote fechado. Dura cerca de 3 dias.' },
  { title: 'Flexibilidade', icon: Heart, color: '#f98fa5', text: 'O quadradinho de chocolate com café depois do almoço e refeições livres moderadas no fim de semana fazem parte do plano.' }
]

export const essentials: EssentialsGroup[] = [
  { name: 'Proteínas e laticínios', items: ['Ovos', 'Sobrecoxa desossada', 'Peito de frango', 'Carne moída magra', 'Leite', 'Queijo fatiado', 'Iogurte natural'] },
  { name: 'Hortifrúti', items: ['Brócolis', 'Abobrinha', 'Tomate', 'Pimentão', 'Cebola', 'Alho', 'Batata', 'Banana', 'Maçã', 'Morango'] },
  { name: 'Despensa e suplementos', items: ['Aveia em flocos', 'Chia', 'Arroz', 'Feijão', 'Pão', 'Whey protein', 'Creatina', 'Café', 'Chocolate', 'Cacau em pó', 'Goma de tapioca', 'Azeite', 'Temperos'] }
]
