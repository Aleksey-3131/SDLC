import React, { useState } from 'react';
import { Cart, CartLine } from '../domain/types';
import { subtotalMinor } from '../domain/cart';
import { applyPromo } from '../domain/promo';
import { formatCountdown } from '../domain/reservation';

interface Props {
  cart?: Cart | CartLine[];
  lines?: CartLine[];
  items?: CartLine[];
  remainingMs: number;
  onQuantity?: (eventId: string, ticketTypeId: string, quantity: number) => void;
  onRemove?: (eventId: string, ticketTypeId: string) => void;
  onCheckout?: (promoCode: string) => void;
}

export function CartPanel(props: Props) {
  const { remainingMs, onQuantity, onRemove, onCheckout } = props;
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');

  const rawLines: CartLine[] = Array.isArray(props.cart)
    ? props.cart
    : props.cart?.lines ?? props.lines ?? props.items ?? [];
  const resolvedCart: Cart = { lines: rawLines };

  if (resolvedCart.lines.length === 0) {
    return (
      <aside aria-label="Корзина">
        <h2>Корзина</h2>
        <p>Корзина пуста</p>
      </aside>
    );
  }

  const sub = Array.isArray(rawLines) ? subtotalMinor(rawLines as any) : subtotalMinor(resolvedCart);
  const promo = appliedCode ? applyPromo(appliedCode, sub) : null;
  const total = promo && promo.ok ? promo.totalMinor : sub;

  return (
    <aside aria-label="Корзина">
      <h2>Корзина</h2>
      <p role="status">Бронь действует: {formatCountdown(remainingMs)}</p>
      <ul>
        {resolvedCart.lines.map((line) => (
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
              onChange={(e) => onQuantity?.(line.eventId, line.ticketTypeId, Number(e.target.value))}
            />
            <button type="button" onClick={() => onRemove?.(line.eventId, line.ticketTypeId)}>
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
