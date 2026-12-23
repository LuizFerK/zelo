// Pure parsing of bank push notifications into expenses. No I/O here so it can be unit tested.
//
// NOTE(LuizFerK): The C6 and Caixa wording below is a tolerant guess, not verified against real
// notifications. Every notification is kept in `ingestLog` so the patterns can be tuned.

import type { Category } from '../../src/types'

export type ParseResult =
  | { kind: 'expense'; name: string; amount: number; category: Category }
  | { kind: 'ignored'; reason: string }
  | { kind: 'unparsed' }

// Captures "1.234,56" or "45,90"; parseAmount drops the thousands dots
const MONEY = String.raw`R\$\s?(\d[\d.]*,\d{2})`
const MONEY_RE = new RegExp(MONEY)
const LEADING_INSTALLMENT_RE = new RegExp(String.raw`^\d{1,2}\s?x(?:\s+de\s+${MONEY})?\s+(?:em|no|na)\s+`, 'i')
const INSTALLMENT_VALUE_RE = new RegExp(String.raw`(\d{1,2})\s?x\s+de\s+${MONEY}`, 'i')
const INSTALLMENT_COUNT_RE = /\b(\d{1,2})\s?(?:x\b|parcelas)/i
const MERCHANT_AFTER_RE = new RegExp(String.raw`${MONEY}\s+(?:aprovad[ao]\s+)?(?:em|no|na|-)\s+(.+)$`, 'i')
const MERCHANT_BEFORE_RE = new RegExp(String.raw`(?:compra|pagamento)(?:\s+aprovad[ao])?(?:\s+no\s+(?:cr[ée]dito|d[ée]bito))?\s+(?:em|no|na)\s+(.+?)\s+(?:no valor de|valor|de)\s+${MONEY}`, 'i')
// The greedy prefix anchors on the last label: Caixa writes "para o(a) BCO C6 S.A., no valor de R$4,23 para FULANO",
// where the first "para" names the bank and the last one the recipient
const PIX_RECIPIENT_RE = /^.*\b(?:para|destinat[áa]rio:?|favorecido:?|recebedor:?)\s+(?:o\(a\)\s+)?(.+)$/i

// Money coming in, card bill payments, declines and security messages are never expenses.
// The Caixa mortgage installment is a fixed monthly cost outside the daily budget.
const IGNORE_RULES: { reason: string; pattern: RegExp }[] = [
  { reason: 'incoming', pattern: /\breceb(?:eu|ido|imento)|\bcr[ée]dito em conta|dep[óo]sito|transfer[êe]ncia recebida/i },
  { reason: 'refund', pattern: /estorn|reembols|devolu[çc]/i },
  { reason: 'bill', pattern: /pagamento d[ae] fatura|fatura (?:fechou|fechada|dispon[íi]vel|vence)/i },
  { reason: 'declined', pattern: /negad|recusad|n[ãa]o autorizad|cancelad|n[ãa]o aprovad/i },
  { reason: 'security', pattern: /c[óo]digo|token|senha|acesso|login/i },
  { reason: 'mortgage', pattern: /financiamento|presta[çc][ãa]o|habitac/i },
  { reason: 'scheduled', pattern: /agendad/i }
]

const PIX_PATTERN = /\bpix\b/i
const CARD_PATTERN = /compra|cart[ãa]o|cr[ée]dito|d[ée]bito/i

const CATEGORY_RULES: { category: Category; pattern: RegExp }[] = [
  // Delivery comes before Uber/99 so "Uber Eats" doesn't count as a ride
  { category: 'Delivery', pattern: /ifood|rappi|z[ée] delivery|uber ?eats|aiqfome|james delivery/i },
  { category: 'Uber/99', pattern: /\buber\b|\b99 ?(?:app|tecnologia|pop|taxi)|^99\b/i },
  { category: 'BlaBlaCar', pattern: /blablacar|comuto/i },
  { category: 'Ônibus', pattern: /buser|clickbus|guiche ?virtual|rodovi[áa]ri|via[çc][ãa]o|bilhete|transporte/i },
  { category: 'Farmácia', pattern: /drogasil|droga ?raia|pague menos|panvel|drogaria|farm[áa]c|s[ãa]o jo[ãa]o/i },
  { category: 'Cinema', pattern: /cinemark|kinoplex|cin[ée]polis|\buci\b|cineflix|cinesystem|cinema/i },
  { category: 'Ingresso', pattern: /sympla|eventim|ingresso|ticketmaster|bilheteria/i },
  { category: 'Mercado', pattern: /supermerc|\bmercado(?! ?(?:pago|livre|pag))|carrefour|assa[íi]|atacad|p[ãa]o de a[çc][úu]car|hortifruti|sams? club|zaffari|angeloni|bistek|giassi|fort atacadista|\bmerc\b/i },
  { category: 'Restaurante', pattern: /restaurante|lanchonete|padaria|burger|pizza|\bbar\b|caf[ée]|sushi|churrasc|bistr|grill|lanches/i }
]

export function parseAmount(text: string): number {
  return Number(text.replace(/\./g, '').replace(',', '.'))
}

export function normalizeText(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

export function categorize(name: string): Category {
  return CATEGORY_RULES.find(rule => rule.pattern.test(name))?.category ?? 'Outros'
}

// Portuguese connectives stay lowercase in names ("Joao da Silva"), except as the first word
const LOWERCASE_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'e'])
const BRAND_NAMES: Record<string, string> = { ifood: 'iFood', blablacar: 'BlaBlaCar', mcdonalds: "McDonald's" }
// Payment processors prefix the merchant on card statements: "MP*LOJA", "PAG*LOJA", "IFD*RESTAURANTE"
const PROCESSOR_PREFIX_RE = /^(?:mp|mercadopago|pag|pagseguro|pg|ec|ifd|iz|sumup|picpay|ppro|dl|ebanx|paypal)\s*\*\s*/i

function titleCase(text: string): string {
  return text
    .toLowerCase()
    .split(' ')
    .map((word, index) => {
      if (BRAND_NAMES[word]) return BRAND_NAMES[word]
      if (index > 0 && LOWERCASE_WORDS.has(word)) return word
      return word.replace(/(^|[/-])(\p{L})/gu, (_, sep: string, letter: string) => sep + letter.toUpperCase())
    })
    .join(' ')
}

// Display name for the expense list: no processor prefix, no asterisks, single spaces, readable casing
function displayName(name: string): string {
  return titleCase(normalizeText(name.replace(PROCESSOR_PREFIX_RE, '').replace(/\*/g, ' ')))
}

function cleanName(raw: string | undefined): string | undefined {
  const name = raw
    ?.replace(LEADING_INSTALLMENT_RE, '')
    .replace(/\s+(?:no cart[ãa]o|com (?:o )?cart[ãa]o|cart[ãa]o final|final \d{4}|em \d{1,2}x|\d{1,2}x de).*$/i, '')
    // Banks append the recipient's masked document: "Fulano, CPF ***.123.456-**" or "Loja CNPJ 12.345..."
    .replace(/[,\s-]+(?:cpf|cnpj|chave)\b.*$/i, '')
    .replace(/\s+(?:foi|realizad[ao]|aprovad[ao]|com sucesso|via pix|às?\s+\d{1,2}[:h]\d{2}|em \d{2}\/\d{2}).*$/i, '')
    .replace(/[.!,;:]+$/, '')
    .trim()
  return name && name.length > 1 ? name : undefined
}

function findInstallments(text: string): { count: number; installmentValue?: number } | undefined {
  const withValue = text.match(INSTALLMENT_VALUE_RE)
  if (withValue?.[1] && withValue[2]) return { count: Number(withValue[1]), installmentValue: parseAmount(withValue[2]) }

  const countOnly = text.match(INSTALLMENT_COUNT_RE)
  const count = Number(countOnly?.[1])
  return count > 1 ? { count } : undefined
}

function findCardMerchant(text: string): string | undefined {
  const after = text.match(MERCHANT_AFTER_RE)
  if (after?.[2]) return cleanName(after[2])

  const before = text.match(MERCHANT_BEFORE_RE)
  return cleanName(before?.[1])
}

function findPixRecipient(text: string): string | undefined {
  const match = text.match(PIX_RECIPIENT_RE)
  return cleanName(match?.[1])
}

// The installment value is what counts against the daily budget, never the purchase total
function installmentAmount(total: number, installments: ReturnType<typeof findInstallments>): number {
  if (!installments) return total
  if (installments.installmentValue) return installments.installmentValue
  return Math.round((total / installments.count) * 100) / 100
}

export function parseNotification(title: string, body: string): ParseResult {
  const text = normalizeText(`${title}. ${body}`)

  const ignored = IGNORE_RULES.find(rule => rule.pattern.test(text))
  if (ignored) return { kind: 'ignored', reason: ignored.reason }

  const amountMatch = text.match(MONEY_RE)
  if (!amountMatch?.[1]) return { kind: 'unparsed' }
  const total = parseAmount(amountMatch[1])
  if (!(total > 0)) return { kind: 'unparsed' }

  if (PIX_PATTERN.test(text)) {
    const name = findPixRecipient(body) ?? findPixRecipient(text)
    return {
      kind: 'expense',
      name: name ? `Pix para ${displayName(name)}` : 'Pix',
      amount: total,
      category: name ? categorize(name) : 'Outros'
    }
  }

  if (CARD_PATTERN.test(text)) {
    const installments = findInstallments(text)
    const name = findCardMerchant(body) ?? findCardMerchant(text)
    return {
      kind: 'expense',
      name: name ? displayName(name) : 'Compra no cartão',
      amount: installmentAmount(total, installments),
      category: name ? categorize(name) : 'Outros'
    }
  }

  return { kind: 'unparsed' }
}
