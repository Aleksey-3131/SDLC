import React, { useState } from 'react';
import { Cart } from '../domain/types';
import { subtotalMinor } from '../domain/cart';
import { applyPromo } from '../domain/promo';
import { formatCountdown } from '../domain/reservation';

interface Props {
  cart: Cart;
  remainingMs: number;
  onQuantity: (eventId: string, ticketTypeId: string, quantity: number) => void;
  onRemove: (eventId: string, ticketTypeId: string) => void;
  onCheckout?: (promoCode: string) => void;
}

export function CartPanel({ cart, remainingMs, onQuantity, onRemove, onCheckout }: Props) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');

  if (cart.lines.length === 0) {
    return (
      <aside aria-label="Корзина">
        <h2>Корзина</h2>
        <p>Корзина пуста</p>
      </aside>
    );
  }

  const sub = subtotalMinor(cart);
  const promo = appliedCode ? applyPromo(appliedCode, sub) : null;
  const total = promo && promo.ok ? promo.totalMinor : sub;

  return (
    <aside aria-label="Корзина">
      <h2>Корзина</h2>
      <p role="status">Бронь действует: {formatCountdown(remainingMs)}</p>
      <ul>
        {cart.lines.map((line) => (
          <li key={`${line.eventId}:${line.ticketTypeId}`}>
            <span>
              {line.eventTitle} — {line.ticketName} ({(line.unitPriceMinor / 100).toFixed(2)} BYN)
            </span>
            <input
              type="number"
              min={1}
              max={line.maxAvailable}
              aria-label={`Количество ${line.ticketName}`}
              value={line.quantity}
              onChange={(e) => onQuantity(line.eventId, line.ticketTypeId, Number(e.target.value))}
            />
            <button type="button" onClick={() => onRemove(line.eventId, line.ticketTypeId)}>
              Удалить
            </button>
          </li>
        ))}
      </ul>

      <div>
        <input
          type="text"
          placeholder="Промокод"
          aria-label="Промокод"
          value={promoInput}
          onChange={(e) => setPromoInput(e.target.value)}
        />
        <button type="button" onClick={() => setAppliedCode(promoInput)}>
          Применить
        </button>
        {promo && !promo.ok && <p role="alert">{promo.reason}</p>}
        {promo && promo.ok && <p>Скидка: -{(promo.discountMinor / 100).toFixed(2)} BYN</p>}
      </div>

      <p>
        <strong>Итого: {(total / 100).toFixed(2)} BYN</strong>
      </p>

      {onCheckout && (
        <button type="button" onClick={() => onCheckout(promo && promo.ok ? promo.code : '')}>
          Оформить заказ
        </button>
      )}
    </aside>
  );
}
