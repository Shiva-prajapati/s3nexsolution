import { useState } from 'react'
import { ShoppingBag, Plus, Minus, CircleCheck } from 'lucide-react'
import { money, ProductPhoto, Modal } from '../ui'
import { find, SearchField } from './Shared'

const items = [
  {
    name: 'Arc Headphones',
    price: 6490,
    group: 'Audio',
    detail:
      'Over-ear headphones with soft cushions, active noise cancellation and up to 32 hours of playback.',
  },
  {
    name: 'Studio Keyboard',
    price: 3950,
    group: 'Desk',
    detail: 'A compact wireless mechanical keyboard with tactile switches and warm ivory keycaps.',
  },
  {
    name: 'Tempo Watch',
    price: 8500,
    group: 'Wearables',
    detail:
      'A lightweight aluminium sport watch with a graphite strap, step tracking and a bright OLED display.',
  },
  {
    name: 'Air Earbuds',
    price: 2490,
    group: 'Audio',
    detail: 'Pocket-sized wireless earbuds with a USB-C charging case and three sizes of silicone tips.',
  },
  {
    name: 'Echo Speaker',
    price: 3490,
    group: 'Audio',
    detail:
      'A portable stereo speaker wrapped in navy mesh, with a splash-resistant shell and a carry loop.',
  },
  {
    name: 'Glide Mouse',
    price: 1890,
    group: 'Desk',
    detail:
      'A contoured wireless mouse with quiet switches, adjustable sensitivity and a metal scroll wheel.',
  },
]
type Panel = number | 'Shopping cart' | 'Sample checkout' | 'Order confirmation' | null
export default function Shop() {
  const [query, search] = useState('')
  const [group, filter] = useState('All categories')
  const [cart, set] = useState(items.map(() => 0))
  const [panel, open] = useState<Panel>(null)
  const [delivery, choose] = useState('Standard delivery')
  const [order, confirm] = useState({ total: 0, qty: 0 })
  const qty = cart.reduce((a, b) => a + b, 0)
  const sum = cart.reduce((total, n, i) => total + n * items[i].price, 0)
  const total = sum + (delivery === 'Express delivery' ? 150 : 0)
  const visible = items
    .map((item, i) => ({ ...item, i }))
    .filter((v) => find(v.name, query) && (group === 'All categories' || group === v.group))
  function change(index: number, by: number) {
    set((prev) => prev.map((n, i) => (i === index ? Math.min(99, Math.max(0, n + by)) : n)))
  }
  return (
    <>
      <div className="demo-head">
        <h3>Studio Store</h3>
        <button className="solid" onClick={() => open('Shopping cart')}>
          <ShoppingBag size={17} /> Cart ({qty})
        </button>
      </div>
      <div className="tools">
        <SearchField query={query} set={search} label="Search products" />
        <select value={group} aria-label="Product category" onChange={(e) => filter(e.target.value)}>
          {['All categories', 'Audio', 'Desk', 'Wearables'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {!visible.length && (
        <p>
          No products match your search.{' '}
          <button
            className="link"
            onClick={() => {
              filter('All categories')
              search('')
            }}
          >
            Clear filters
          </button>
        </p>
      )}
      <div className="store-grid">
        {visible.map(({ name, price, i }) => (
          <div key={name}>
            <button className="product" onClick={() => open(i)} aria-label={'View ' + name}>
              <ProductPhoto index={i} name={name} />
              <b>{name}</b>
            </button>
            <div>
              <span>{money(price)}</span>
              <button
                className="soft"
                aria-label={'Add ' + name + ' to cart'}
                onClick={() => change(i, 1)}
                disabled={cart[i] >= 99}
              >
                <Plus size={15} />
                {cart[i] ? 'Add (' + cart[i] + ')' : 'Add'}
              </button>
            </div>
          </div>
        ))}
      </div>
      {panel !== null && (
        <Modal title={typeof panel === 'number' ? items[panel].name : panel} close={() => open(null)}>
          <div className="sample">Sample store · No real orders or payments</div>
          {typeof panel === 'number' ? (
            <>
              <div className="product-detail">
                <ProductPhoto index={panel} name={items[panel].name} />
                <p>{items[panel].detail}</p>
              </div>
              <button
                className="button primary"
                disabled={cart[panel] >= 99}
                onClick={() => {
                  change(panel, 1)
                  open('Shopping cart')
                }}
              >
                Add to cart · {money(items[panel].price)}
              </button>
            </>
          ) : panel === 'Order confirmation' ? (
            <>
              <p>
                <CircleCheck size={20} /> Sample order confirmed
              </p>
              <p>
                {order.qty} item{order.qty !== 1 ? 's' : ''} · {delivery} · {money(order.total)}
              </p>
              <button className="button subtle" onClick={() => open(null)}>
                Continue shopping
              </button>
            </>
          ) : qty === 0 ? (
            <p>
              Your cart is empty.{' '}
              <button className="text-link" onClick={() => open(null)}>
                Browse products
              </button>
            </p>
          ) : (
            <>
              {cart.map(
                (n, i) =>
                  n > 0 && (
                    <div key={i} className="cart-line">
                      <span>{items[i].name}</span>
                      {panel === 'Shopping cart' ? (
                        <div>
                          <button aria-label={'Decrease ' + items[i].name} onClick={() => change(i, -1)}>
                            <Minus size={15} />
                          </button>
                          {n}
                          <button
                            aria-label={'Increase ' + items[i].name}
                            disabled={n >= 99}
                            onClick={() => change(i, 1)}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ) : (
                        <span>× {n}</span>
                      )}
                      <b>{money(items[i].price * n)}</b>
                    </div>
                  ),
              )}
              {panel === 'Sample checkout' && (
                <>
                  <p>Sample recipient · Alex Sharma, New Delhi</p>
                  <label>
                    Delivery method
                    <select value={delivery} onChange={(e) => choose(e.target.value)}>
                      <option value="Standard delivery">Standard delivery · Free</option>
                      <option value="Express delivery">Express delivery · ₹150</option>
                    </select>
                  </label>
                </>
              )}
              <div className="cart-line">
                <b>{panel === 'Shopping cart' ? 'Subtotal' : 'Total'}</b>
                <b>{money(panel === 'Shopping cart' ? sum : total)}</b>
              </div>
              {panel === 'Shopping cart' ? (
                <button className="button primary" onClick={() => open('Sample checkout')}>
                  Sample checkout
                </button>
              ) : (
                <div className="actions">
                  <button className="button subtle" onClick={() => open('Shopping cart')}>
                    Edit cart
                  </button>
                  <button
                    className="button primary"
                    onClick={() => {
                      confirm({ qty, total })
                      set(cart.map(() => 0))
                      open('Order confirmation')
                    }}
                  >
                    Confirm sample order
                  </button>
                </div>
              )}
            </>
          )}
        </Modal>
      )}
    </>
  )
}
