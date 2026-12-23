import { describe, expect, test } from 'bun:test'
import { categorize, parseAmount, parseNotification } from './parse'

// NOTE(LuizFerK): Sample wording is plausible but not copied from real notifications yet.
// Replace these with anonymized real ones as they show up in ingestUnparsed.

describe('parseAmount', () => {
  test('handles thousands separators and cents', () => {
    expect(parseAmount('1.234,56')).toBe(1234.56)
    expect(parseAmount('45,90')).toBe(45.9)
  })
})

describe('card purchases', () => {
  test('merchant after the amount', () => {
    expect(parseNotification('Compra aprovada', 'Compra de R$ 45,90 aprovada em SUPERMERCADO BOM PRECO no cartão final 1234')).toEqual({
      kind: 'expense',
      name: 'Supermercado Bom Preco',
      amount: 45.9,
      category: 'Mercado'
    })
  })

  test('merchant before the amount', () => {
    const result = parseNotification('C6 Bank', 'Compra no crédito em IFOOD *RESTAURANTE no valor de R$ 62,30')
    expect(result).toMatchObject({ kind: 'expense', name: 'Ifood *Restaurante', amount: 62.3, category: 'Delivery' })
  })

  test('uber eats is delivery, uber is a ride', () => {
    expect(categorize('UBER EATS')).toBe('Delivery')
    expect(categorize('UBER *TRIP')).toBe('Uber/99')
  })

  test('mercado pago is not a grocery store', () => {
    expect(categorize('MERCADO PAGO *LOJA')).toBe('Outros')
  })

  test('installments count only the installment value when shown', () => {
    const result = parseNotification('Compra aprovada', 'Compra de R$ 300,00 em 3x de R$ 100,00 em MAGAZINE LOJA')
    expect(result).toMatchObject({ kind: 'expense', amount: 100, name: 'Magazine Loja' })
  })

  test('installments divide the total when only the count is shown', () => {
    const result = parseNotification('Compra aprovada', 'Compra de R$ 250,00 em 2x em LOJA ABC')
    expect(result).toMatchObject({ kind: 'expense', amount: 125, name: 'Loja Abc' })
  })

  test('falls back to a generic name', () => {
    expect(parseNotification('Cartão de crédito', 'Compra aprovada: R$ 12,00')).toMatchObject({ kind: 'expense', name: 'Compra no cartão', category: 'Outros' })
  })
})

describe('pix', () => {
  test('recipient after "para"', () => {
    expect(parseNotification('Pix enviado', 'Você enviou um Pix de R$ 50,00 para JOAO DA SILVA')).toEqual({
      kind: 'expense',
      name: 'Joao Da Silva',
      amount: 50,
      category: 'Outros'
    })
  })

  test('drops the masked CPF after the recipient', () => {
    expect(parseNotification('Pix enviado', 'Você enviou um Pix de R$ 10,00 para MARIA SOUZA, CPF ***.123.456-**')).toMatchObject({ name: 'Maria Souza', amount: 10 })
  })

  test('recipient after a label', () => {
    const result = parseNotification('Pix realizado', 'Pix enviado com sucesso. Valor: R$ 20,00. Destinatário: DROGARIA CENTRAL')
    expect(result).toMatchObject({ kind: 'expense', name: 'Drogaria Central', amount: 20, category: 'Farmácia' })
  })
})

describe('ignored', () => {
  test.each([
    ['Pix recebido', 'Você recebeu um Pix de R$ 100,00 de MARIA', 'incoming'],
    ['Estorno', 'Estorno de R$ 45,90 em SUPERMERCADO', 'refund'],
    ['Fatura', 'Pagamento da fatura de R$ 1.200,00 confirmado', 'bill'],
    ['Compra negada', 'Compra de R$ 30,00 negada em LOJA', 'declined'],
    ['Caixa', 'Débito da prestação do financiamento habitacional de R$ 1.500,00', 'mortgage'],
    ['Pix agendado', 'Pix de R$ 80,00 agendado para amanhã', 'scheduled']
  ])('%s', (title, body, reason) => {
    expect(parseNotification(title, body)).toEqual({ kind: 'ignored', reason })
  })
})

describe('unparsed', () => {
  test('no amount', () => {
    expect(parseNotification('C6 Bank', 'Confira as novidades do app')).toEqual({ kind: 'unparsed' })
  })

  test('amount without a known payment kind', () => {
    expect(parseNotification('C6 Bank', 'Seu saldo é R$ 300,00')).toEqual({ kind: 'unparsed' })
  })
})
