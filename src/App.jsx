import React from "react";
import backpackImage from "../assets/equipment-backpack.jpg";
import furnitureImage from "../assets/equipment-furniture.jpg";
import lightingImage from "../assets/equipment-lighting.jpg";
import sleepingBagImage from "../assets/equipment-sleeping-bag.jpg";
import stoveImage from "../assets/equipment-stove.jpg";
import tentImage from "../assets/equipment-tent.jpg";
import { useEffect, useState } from "react";

const defaultGearCards = [
  {
    id: "bundle-weekend-camp-kit",
    title: "Weekend Camp Kit",
    price: "From R850",
    dailyRate: 850,
    description: "A quick-start bundle with a weather-ready tent, sleeping setup, and camp lighting.",
    items: ["2-person dome tent", "2 sleeping bags", "2 camping chairs"],
    image: tentImage,
  },
  {
    id: "bundle-family-explorer-set",
    title: "Family Explorer Set",
    price: "From R1 650",
    dailyRate: 1650,
    description: "Built for small families who want all the basics sorted before they leave town.",
    items: ["4-person tent", "4 sleeping mats", "cooler box + stove"],
    featured: true,
    image: furnitureImage,
  },
  {
    id: "bundle-adventure-pro-loadout",
    title: "Adventure Pro Loadout",
    price: "From R2 400",
    dailyRate: 2400,
    description: "For serious weekend trips with extra shelter, cooking gear, and rugged storage.",
    items: ["Canvas tent", "cook station", "lanterns + utility table"],
    image: backpackImage,
  },
];

const steps = [
  {
    label: "Step 1",
    title: "Choose your gear",
    text: "Pick a ready-made rental kit or mix items around the kind of trip your client is planning.",
  },
  {
    label: "Step 2",
    title: "Lock in dates",
    text: "Reserve by trip date so the right equipment is packed, labelled, and ready for collection.",
  },
  {
    label: "Step 3",
    title: "Collect and camp",
    text: "Your client gets a smooth pickup, a gear checklist, and a clear return process after the trip.",
  },
];

const highlights = [
  "Premium tents, chairs, coolers, and cooking gear for hire",
  "A familiar luxury-outdoors style that matches the reference design",
  "Built as a clean React starter your team can expand for bookings later",
];

const defaultIndividualItems = [
  {
    id: "item-4-person-tent",
    title: "4-Person Tent",
    price: "R580/day",
    dailyRate: 580,
    image: tentImage,
    tag: "Popular",
  },
  {
    id: "item-60l-hiking-backpack",
    title: "60L Hiking Backpack",
    price: "R280/day",
    dailyRate: 280,
    image: backpackImage,
  },
  {
    id: "item-sleeping-bag",
    title: "Sleeping Bag",
    price: "R180/day",
    dailyRate: 180,
    image: sleepingBagImage,
  },
  {
    id: "item-camping-stove",
    title: "Camping Stove",
    price: "R220/day",
    dailyRate: 220,
    image: stoveImage,
  },
  {
    id: "item-camp-lighting-set",
    title: "Camp Lighting Set",
    price: "R140/day",
    dailyRate: 140,
    image: lightingImage,
  },
  {
    id: "item-camping-furniture-set",
    title: "Camping Furniture Set",
    price: "R320/day",
    dailyRate: 320,
    image: furnitureImage,
  },
];

const deliveryFees = {
  pickup: 0,
  local: 100,
  outside: 200,
};

const initialCheckout = {
  firstName: "",
  surname: "",
  address: "",
  email: "",
  fulfilment: "pickup",
};

const initialAccount = {
  firstName: "",
  surname: "",
  address: "",
  email: "",
  password: "",
};

const initialSignin = {
  email: "",
  password: "",
};

const SITE_ADMIN_EMAIL = "mongale.prince@gmail.com";
const STORAGE_KEYS = {
  account: "camping-site-account",
  gearCards: "camping-site-gear-cards",
  individualItems: "camping-site-individual-items",
  cartItems: "camping-site-cart-items",
};

const STRIPE_TEST_PAYMENT_LINK = import.meta.env.VITE_STRIPE_TEST_PAYMENT_LINK || "";

const initialAdminItem = {
  title: "",
  price: "",
  dailyRate: "",
  description: "",
  image: "",
  category: "individual",
};

const createCartItem = (product) => ({
  id: product.id,
  title: product.title,
  price: product.price,
  dailyRate: product.dailyRate,
  image: product.image,
  quantity: 1,
});

const formatCurrency = (amount) => `R${amount.toLocaleString("en-ZA")}`;

const calculateDayCount = (from, to) => {
  if (!from || !to) {
    return 0;
  }

  const start = new Date(from);
  const end = new Date(to);
  const diff = end.getTime() - start.getTime();

  if (Number.isNaN(diff) || diff < 0) {
    return 0;
  }

  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
};

export default function App() {
  const [gearCards, setGearCards] = useState(defaultGearCards);
  const [individualItems, setIndividualItems] = useState(defaultIndividualItems);
  const [selectedItem, setSelectedItem] = useState(null);
  const [bookingDates, setBookingDates] = useState({ from: "", to: "" });
  const [quantity, setQuantity] = useState(1);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [checkoutData, setCheckoutData] = useState(initialCheckout);
  const [account, setAccount] = useState(null);
  const [showSignup, setShowSignup] = useState(false);
  const [signupData, setSignupData] = useState(initialAccount);
  const [authMode, setAuthMode] = useState("signup");
  const [signinData, setSigninData] = useState(initialSignin);
  const [cartItems, setCartItems] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [cartCheckout, setCartCheckout] = useState(false);
  const [pendingCartCheckout, setPendingCartCheckout] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminItem, setAdminItem] = useState(initialAdminItem);
  const isAdmin = account?.email?.toLowerCase() === SITE_ADMIN_EMAIL;

  useEffect(() => {
    try {
      const savedAccount = localStorage.getItem(STORAGE_KEYS.account);
      const savedGearCards = localStorage.getItem(STORAGE_KEYS.gearCards);
      const savedIndividualItems = localStorage.getItem(STORAGE_KEYS.individualItems);
      const savedCartItems = localStorage.getItem(STORAGE_KEYS.cartItems);

      if (savedAccount) {
        setAccount(JSON.parse(savedAccount));
      }

      if (savedGearCards) {
        setGearCards(JSON.parse(savedGearCards));
      }

      if (savedIndividualItems) {
        setIndividualItems(JSON.parse(savedIndividualItems));
      }

      if (savedCartItems) {
        setCartItems(JSON.parse(savedCartItems));
      }
    } catch (error) {
      console.error("Failed to load saved site data", error);
    }
  }, []);

  useEffect(() => {
    try {
      if (account) {
        localStorage.setItem(STORAGE_KEYS.account, JSON.stringify(account));
      } else {
        localStorage.removeItem(STORAGE_KEYS.account);
      }
    } catch (error) {
      console.error("Failed to save account", error);
    }
  }, [account]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.gearCards, JSON.stringify(gearCards));
    } catch (error) {
      console.error("Failed to save gear cards", error);
    }
  }, [gearCards]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.individualItems, JSON.stringify(individualItems));
    } catch (error) {
      console.error("Failed to save individual items", error);
    }
  }, [individualItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cartItems, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Failed to save cart items", error);
    }
  }, [cartItems]);

  const openBooking = (item) => {
    setSelectedItem(item);
    setBookingDates({ from: "", to: "" });
    setQuantity(1);
  };

  const closeBooking = () => {
    setSelectedItem(null);
  };

  const openCheckout = () => {
    if (!selectedItem || !bookingDates.from || !bookingDates.to) {
      window.alert("Please choose both a start date and an end date before continuing.");
      return;
    }

    setCheckoutItem({
      ...selectedItem,
      from: bookingDates.from,
      to: bookingDates.to,
      quantity,
    });
    setCheckoutData(
      account
        ? {
            firstName: account.firstName,
            surname: account.surname,
            address: account.address,
            email: account.email,
            fulfilment: "pickup",
          }
        : initialCheckout,
    );
    setSelectedItem(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeCheckout = () => {
    setCheckoutItem(null);
    setCartCheckout(false);
  };

  const addToCart = (product) => {
    setCartItems((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...current, createCartItem(product)];
    });
    setShowCart(true);
  };

  const updateCartQuantity = (id, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCartItems((current) => current.filter((item) => item.id !== id));
      return;
    }

    setCartItems((current) =>
      current.map((item) => (item.id === id ? { ...item, quantity: nextQuantity } : item)),
    );
  };

  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.dailyRate * item.quantity, 0);

  const openCartCheckout = () => {
    if (!cartItems.length) {
      window.alert("Your cart is empty.");
      return;
    }

    if (!account) {
      setPendingCartCheckout(true);
      setAuthMode("signup");
      setShowSignup(true);
      return;
    }

    setCheckoutItem(null);
    setCartCheckout(true);
    setShowCart(false);
    setCheckoutData(
      account
        ? {
            firstName: account.firstName,
            surname: account.surname,
            address: account.address,
            email: account.email,
            fulfilment: "pickup",
          }
        : initialCheckout,
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSignup = () => {
    setAuthMode("signup");
    setShowSignup(true);
  };

  const openSignin = () => {
    setAuthMode("signin");
    setShowSignup(true);
  };

  const closeSignup = () => {
    setShowSignup(false);
  };

  const handleSignOut = () => {
    setAccount(null);
    setCheckoutData(initialCheckout);
    setShowAdmin(false);
  };

  const handleSignup = () => {
    if (!signupData.firstName || !signupData.surname || !signupData.address || !signupData.email || !signupData.password) {
      window.alert("Please complete all signup fields.");
      return;
    }

    setAccount(signupData);
    setCheckoutData((current) => ({
      ...current,
      firstName: signupData.firstName,
      surname: signupData.surname,
      address: signupData.address,
      email: signupData.email,
    }));
    setShowSignup(false);

    if (pendingCartCheckout) {
      setPendingCartCheckout(false);
      setCheckoutItem(null);
      setCartCheckout(true);
      setShowCart(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSignin = () => {
    if (!account) {
      window.alert("No saved account found yet. Please create an account first.");
      return;
    }

    if (signinData.email !== account.email || signinData.password !== account.password) {
      window.alert("The email or password does not match the saved account.");
      return;
    }

    setCheckoutData((current) => ({
      ...current,
      firstName: account.firstName,
      surname: account.surname,
      address: account.address,
      email: account.email,
    }));
    setShowSignup(false);

    if (pendingCartCheckout) {
      setPendingCartCheckout(false);
      setCheckoutItem(null);
      setCartCheckout(true);
      setShowCart(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleAdminAddItem = () => {
    if (!isAdmin) {
      window.alert("Only the site admin can add items.");
      return;
    }

    if (!adminItem.title || !adminItem.price || !adminItem.dailyRate || !adminItem.image) {
      window.alert("Please complete title, price label, daily rate, and image URL/path.");
      return;
    }

    const newItem = {
      id: `admin-${adminItem.category}-${Date.now()}`,
      title: adminItem.title,
      price: adminItem.price,
      dailyRate: Number(adminItem.dailyRate),
      description:
        adminItem.description || "New rental item added from the admin page.",
      image: adminItem.image,
      ...(adminItem.category === "bundle"
        ? {
            items: ["Custom rental item", "Edit bundle details", "Update included gear"],
          }
        : {}),
    };

    if (adminItem.category === "bundle") {
      setGearCards((current) => [...current, newItem]);
    } else {
      setIndividualItems((current) => [...current, newItem]);
    }

    setAdminItem(initialAdminItem);
    setShowAdmin(false);
  };

  const handleAdminImageBrowse = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAdminItem((current) => ({ ...current, image: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStripeCheckout = () => {
    if (!checkoutData.firstName || !checkoutData.surname || !checkoutData.address || !checkoutData.email) {
      window.alert("Please complete your checkout information before continuing to Stripe.");
      return;
    }

    if (!STRIPE_TEST_PAYMENT_LINK) {
      window.alert(
        "Stripe test mode is not configured yet. Add your test payment link to VITE_STRIPE_TEST_PAYMENT_LINK.",
      );
      return;
    }

    window.open(STRIPE_TEST_PAYMENT_LINK, "_blank", "noopener,noreferrer");
  };

  const rentalDays = calculateDayCount(bookingDates.from, bookingDates.to);
  const modalSubtotal = selectedItem ? selectedItem.dailyRate * quantity * rentalDays : 0;
  const checkoutDays = checkoutItem ? calculateDayCount(checkoutItem.from, checkoutItem.to) : 0;
  const checkoutRental = checkoutItem
    ? checkoutItem.dailyRate * checkoutItem.quantity * checkoutDays
    : 0;
  const checkoutDelivery = checkoutItem || cartCheckout ? deliveryFees[checkoutData.fulfilment] : 0;
  const cartCheckoutSubtotal = cartItems.reduce((sum, item) => sum + item.dailyRate * item.quantity, 0);
  const checkoutTotal = checkoutRental + checkoutDelivery;
  const finalCheckoutTotal = cartCheckout ? cartCheckoutSubtotal + checkoutDelivery : checkoutTotal;

  return (
    <>
      {!checkoutItem && !cartCheckout ? (
        <main className="page-shell">
        <section className="hero" id="top">
          <div className="hero-overlay" />
          <header className="topbar">
            <a className="brand" href="#top">
              <span className="brand-mark" aria-hidden="true">
                △
              </span>
              <span>MorwaleMothiba</span>
            </a>

            <nav className="nav">
              <a href="#equipment">Equipment</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#contact">Contact</a>
            </nav>

            <div className="topbar-actions">
              {isAdmin ? (
                <button type="button" className="button button-ghost button-small" onClick={() => setShowAdmin(true)}>
                  Admin
                </button>
              ) : null}
              <button type="button" className="button button-ghost button-small" onClick={() => setShowCart(true)}>
                Cart ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
              </button>
              {account ? (
                <>
                  <button type="button" className="button button-ghost button-small" onClick={openSignin}>
                    Sign In
                  </button>
                  <button type="button" className="button button-ghost button-small" onClick={handleSignOut}>
                    Sign Out
                  </button>
                </>
              ) : (
                <button type="button" className="button button-ghost button-small" onClick={openSignup}>
                  Sign Up
                </button>
              )}
              <a className="button button-primary button-small" href="#contact">
                Hire Now
              </a>
            </div>
          </header>

          <div className="hero-content">
            <p className="eyebrow">Adventure awaits</p>
            <h1>Gear Up. Get Out There.</h1>
            <p className="hero-copy">
              Premium camping equipment for hire. Everything your client needs for the next outdoor
              adventure, without the full cost of buying new.
            </p>

            <div className="hero-actions">
              <a className="button button-primary" href="#equipment">
                Browse Equipment
                <span aria-hidden="true">→</span>
              </a>
              <a className="button button-ghost" href="#how-it-works">
                How hiring works
              </a>
            </div>
          </div>
        </section>

        <section className="strip">
          <div className="strip-inner">
            {highlights.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </section>

        <section className="section section-light" id="equipment">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow-dark">Equipment</p>
              <h2>Rental kits styled like the original, ready for your client.</h2>
            </div>
            <p>
              This base keeps the same premium hero feel and layout direction, but shifts the
              message toward camping gear rental so you can turn it into a real client website
              quickly.
            </p>
          </div>

          <div className="gear-grid">
            {gearCards.map((card) => (
              <article
                key={card.title}
                className={`gear-card${card.featured ? " gear-card-featured" : ""}`}
              >
                <span className="gear-tag">{card.featured ? "Most Popular" : "Rental Bundle"}</span>
                <strong className="gear-price">{card.price}</strong>
                <h3>{card.title}</h3>
                <p>{card.description}</p>
                <ul>
                  {card.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`button ${card.featured ? "button-light" : "button-primary"}`}
                  onClick={() => openBooking(card)}
                >
                  Reserve this set
                </button>
                <button
                  type="button"
                  className={`button ${card.featured ? "button-outline-light" : "button-ghost"}`}
                  onClick={() => addToCart(card)}
                >
                  Add to cart
                </button>
              </article>
            ))}
          </div>

          <div className="individuals-header">
            <div>
              <p className="eyebrow eyebrow-dark">Individuals</p>
              <h3>Hire single items just like the reference layout.</h3>
            </div>
            <p>
              These can be rented on their own, making it easy for your client to offer bundles and
              one-by-one gear options on the same page.
            </p>
          </div>

          <div className="individual-grid">
            {individualItems.map((item) => (
              <article key={item.title} className="individual-card">
                <button
                  type="button"
                  className="individual-hit"
                  onClick={() => openBooking(item)}
                  aria-label={`Book ${item.title}`}
                >
                  <div className="individual-image-wrap">
                    {item.tag ? <span className="individual-tag">{item.tag}</span> : null}
                    <img src={item.image} alt={item.title} className="individual-image" />
                  </div>

                  <div className="individual-meta">
                    <h4>{item.title}</h4>
                    <strong>{item.price}</strong>
                  </div>
                </button>
                <div className="individual-actions">
                  <button type="button" className="button button-ghost" onClick={() => addToCart(item)}>
                    Add to cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section section-dark" id="how-it-works">
          <div className="section-heading section-heading-dark">
            <div>
              <p className="eyebrow">How it works</p>
              <h2>Simple rental flow, strong visual first impression.</h2>
            </div>
            <p>
              The structure is ready for you to connect to enquiries, WhatsApp, or a booking form
              once the client approves the landing page.
            </p>
          </div>

          <div className="steps-grid">
            {steps.map((step) => (
              <article key={step.title} className="step-card">
                <span>{step.label}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section section-light testimonials">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow-dark">Why this base works</p>
              <h2>Close to the reference, but ready for camping hire.</h2>
            </div>
            <p>
              Quality gear, clear pricing, and a simple booking process help make every camping trip
              easier to plan.
            </p>
          </div>

        <div className="testimonial-grid">
          <article className="testimonial-card testimonial-photo camp-photo-one" />
          <article className="testimonial-card">
            <p>
              “The equipment was clean, the pickup was simple, and everything we needed was ready
              for the trip.”
            </p>
            <strong>Weekend Camper</strong>
          </article>
          <article className="testimonial-card">
            <p>
              “Booking online was quick and easy, and the gear quality made the whole experience
              feel stress-free.”
              </p>
              <strong>Adventure Group</strong>
            </article>
          </div>
        </section>

        <section className="section">
          <div className="cta-panel" id="contact">
            <div>
              <p className="eyebrow">Plan your next trip</p>
              <h2>Get the camping gear you need for your next outdoor adventure.</h2>
              <p>
                Browse premium rental equipment, choose the items that fit your trip, and book with
                confidence for pickup or delivery.
              </p>
            </div>

            <div className="cta-actions">
              <a className="button button-light" href="mailto:hello@trailhavenhire.com">
                Email Enquiry
              </a>
              <a className="button button-outline-light" href="#equipment">
                View Equipment
              </a>
            </div>
          </div>
        </section>

        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-block">
              <a className="brand footer-brand" href="#top">
                <span className="brand-mark" aria-hidden="true">
                  △
                </span>
                <span>MorwaleMothiba</span>
              </a>
              <p className="footer-copy">
                Reliable camping gear hire for weekends away, group trips, and memorable outdoor
                experiences.
              </p>
            </div>

            <div className="footer-block">
              <h3>Quick Links</h3>
              <div className="footer-links">
                <a href="#equipment">Equipment</a>
                <a href="#how-it-works">How It Works</a>
                <a href="#contact">Terms &amp; Conditions</a>
                <a href="#contact">FAQ</a>
              </div>
            </div>

            <div className="footer-block">
              <h3>Get In Touch</h3>
              <div className="footer-contact">
                <p>Email us for bookings and rental enquiries</p>
                <p>Call us for quick assistance and availability</p>
                <p>Visit us or collect your gear from our location</p>
              </div>
            </div>

            <div className="footer-block">
              <h3>Find Us</h3>
              <div className="footer-map-placeholder">
                <div className="footer-map-card">
                  <img
                    src={tentImage}
                    alt="Camping gear ready for an outdoor trip"
                    className="footer-map-image"
                  />
                  <div className="footer-map-overlay">
                    <p>Our collection point</p>
                    <span>Add your Google Map or address here when ready</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </footer>
        </main>
      ) : null}

      {selectedItem ? (
        <div className="booking-overlay" role="dialog" aria-modal="true" aria-labelledby="booking-title">
          <div className="booking-modal">
            <button type="button" className="booking-close" onClick={closeBooking} aria-label="Close booking popup">
              ×
            </button>

            <div className="booking-media">
              <img src={selectedItem.image} alt={selectedItem.title} className="booking-image" />
            </div>

            <div className="booking-content">
              <p className="eyebrow eyebrow-dark">Book item</p>
              <h2 id="booking-title">{selectedItem.title}</h2>
              <p className="booking-price">{selectedItem.price}</p>
              {account ? (
                <p className="account-pill">
                  Fast checkout enabled for {account.firstName} {account.surname}
                </p>
              ) : (
                <div className="auth-inline-actions">
                  <button type="button" className="inline-signup" onClick={openSignup}>
                    Sign up for faster checkout
                  </button>
                  <button type="button" className="inline-signup" onClick={openSignin}>
                    Already have an account? Sign in
                  </button>
                </div>
              )}
              <p className="booking-copy">
                Choose the rental period below. The date fields use your browser calendar picker so
                the client can select a start and end date easily.
              </p>

              <form className="booking-form">
                <label className="booking-field">
                  <span>From</span>
                  <input
                    type="date"
                    value={bookingDates.from}
                    onChange={(event) =>
                      setBookingDates((current) => ({ ...current, from: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field">
                  <span>To</span>
                  <input
                    type="date"
                    value={bookingDates.to}
                    min={bookingDates.from || undefined}
                    onChange={(event) =>
                      setBookingDates((current) => ({ ...current, to: event.target.value }))
                    }
                  />
                </label>

                <div className="booking-field">
                  <span>Quantity</span>
                  <div className="quantity-picker">
                    <button
                      type="button"
                      className="quantity-button"
                      onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    >
                      -
                    </button>
                    <div className="quantity-value">{quantity}</div>
                    <button
                      type="button"
                      className="quantity-button"
                      onClick={() => setQuantity((current) => current + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="booking-summary">
                  <div>
                    <span>Days</span>
                    <strong>{rentalDays || 0}</strong>
                  </div>
                  <div>
                    <span>Item price</span>
                    <strong>{formatCurrency(selectedItem.dailyRate)}/day</strong>
                  </div>
                  <div>
                    <span>Quantity</span>
                    <strong>{quantity}</strong>
                  </div>
                  <div>
                    <span>Subtotal</span>
                    <strong>{formatCurrency(modalSubtotal)}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="button button-primary booking-submit"
                  onClick={openCheckout}
                >
                  Continue Booking
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {showCart ? (
        <div className="booking-overlay" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <div className="cart-modal">
            <button type="button" className="booking-close" onClick={() => setShowCart(false)} aria-label="Close cart">
              ×
            </button>

            <div className="cart-content">
              <p className="eyebrow eyebrow-dark">Cart</p>
              <h2 id="cart-title">Your equipment cart</h2>
              <p className="booking-copy">
                Add multiple rental items, adjust quantities, then continue to checkout.
              </p>

              <div className="cart-list">
                {cartItems.length ? (
                  cartItems.map((item) => (
                    <article key={item.id} className="cart-item">
                      <img src={item.image} alt={item.title} className="cart-item-image" />
                      <div className="cart-item-copy">
                        <h3>{item.title}</h3>
                        <p>{formatCurrency(item.dailyRate)}</p>
                      </div>
                      <div className="cart-item-actions">
                        <button type="button" className="quantity-button" onClick={() => updateCartQuantity(item.id, item.quantity - 1)}>
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" className="quantity-button" onClick={() => updateCartQuantity(item.id, item.quantity + 1)}>
                          +
                        </button>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="checkout-account-banner">Your cart is empty. Add products to continue.</div>
                )}
              </div>

              <div className="cart-footer">
                <div className="cart-total">
                  <span>Subtotal</span>
                  <strong>{formatCurrency(cartSubtotal)}</strong>
                </div>
                <button type="button" className="button button-primary" onClick={openCartCheckout}>
                  Checkout cart
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {showAdmin ? (
        <div className="booking-overlay" role="dialog" aria-modal="true" aria-labelledby="admin-title">
          <div className="signup-modal">
            <button type="button" className="booking-close" onClick={() => setShowAdmin(false)} aria-label="Close admin page">
              ×
            </button>

            <div className="signup-content">
              <div className="auth-header">
                <p className="eyebrow eyebrow-dark">Admin</p>
                <h2 id="admin-title">Add rental item</h2>
                <p className="booking-copy">
                  Signed in as {SITE_ADMIN_EMAIL}. Create a new bundle or individual product and publish it straight into the storefront.
                </p>
              </div>

              <div className="signup-form">
                <label className="booking-field">
                  <span>Title</span>
                  <input
                    type="text"
                    value={adminItem.title}
                    onChange={(event) =>
                      setAdminItem((current) => ({ ...current, title: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field">
                  <span>Category</span>
                  <select
                    value={adminItem.category}
                    onChange={(event) =>
                      setAdminItem((current) => ({ ...current, category: event.target.value }))
                    }
                  >
                    <option value="individual">Individual item</option>
                    <option value="bundle">Bundle</option>
                  </select>
                </label>

                <label className="booking-field">
                  <span>Price label</span>
                  <input
                    type="text"
                    placeholder="R250/day"
                    value={adminItem.price}
                    onChange={(event) =>
                      setAdminItem((current) => ({ ...current, price: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field">
                  <span>Daily rate</span>
                  <input
                    type="number"
                    placeholder="250"
                    value={adminItem.dailyRate}
                    onChange={(event) =>
                      setAdminItem((current) => ({ ...current, dailyRate: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field signup-span-2">
                  <span>Description</span>
                  <input
                    type="text"
                    value={adminItem.description}
                    onChange={(event) =>
                      setAdminItem((current) => ({ ...current, description: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field signup-span-2">
                  <span>Image path or URL</span>
                  <input
                    type="text"
                    placeholder="/assets/new-item.jpg or https://..."
                    value={adminItem.image}
                    onChange={(event) =>
                      setAdminItem((current) => ({ ...current, image: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field signup-span-2">
                  <span>Browse image</span>
                  <input type="file" accept="image/*" onChange={handleAdminImageBrowse} />
                </label>

                <button type="button" className="button button-primary signup-span-2" onClick={handleAdminAddItem}>
                  Add Item
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {checkoutItem || cartCheckout ? (
        <div className="checkout-page">
          <section className="checkout-shell">
            <div className="checkout-header">
              <div>
                <p className="eyebrow eyebrow-dark">Checkout</p>
                <h1>{cartCheckout ? "Complete your order" : "Complete your booking"}</h1>
                <p className="checkout-intro">
                  Enter the customer information below and choose whether the gear will be picked up
                  or delivered.
                </p>
              </div>
              <button type="button" className="button button-ghost" onClick={closeCheckout}>
                Back to site
              </button>
            </div>

            <div className="checkout-layout">
              <form className="checkout-form">
                {account ? (
                  <div className="checkout-account-banner checkout-span-2">
                    Signed in as {account.firstName} {account.surname}. Your details were filled in automatically for a faster checkout.
                  </div>
                ) : (
                  <div className="checkout-account-banner checkout-span-2">
                    Want a faster checkout next time?{" "}
                    <button type="button" className="checkout-link-button" onClick={openSignup}>
                      Create an account
                    </button>
                    {" "}or{" "}
                    <button type="button" className="checkout-link-button" onClick={openSignin}>
                      sign in
                    </button>
                  </div>
                )}

                <label className="booking-field">
                  <span>Name</span>
                  <input
                    type="text"
                    value={checkoutData.firstName}
                    onChange={(event) =>
                      setCheckoutData((current) => ({ ...current, firstName: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field">
                  <span>Surname</span>
                  <input
                    type="text"
                    value={checkoutData.surname}
                    onChange={(event) =>
                      setCheckoutData((current) => ({ ...current, surname: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field checkout-span-2">
                  <span>Address</span>
                  <input
                    type="text"
                    value={checkoutData.address}
                    onChange={(event) =>
                      setCheckoutData((current) => ({ ...current, address: event.target.value }))
                    }
                  />
                </label>

                <label className="booking-field checkout-span-2">
                  <span>Email</span>
                  <input
                    type="email"
                    value={checkoutData.email}
                    onChange={(event) =>
                      setCheckoutData((current) => ({ ...current, email: event.target.value }))
                    }
                  />
                </label>

                <div className="booking-field checkout-span-2">
                  <span>Delivery or pickup</span>
                  <div className="fulfilment-options">
                    <label className="fulfilment-card">
                      <input
                        type="radio"
                        name="fulfilment"
                        checked={checkoutData.fulfilment === "pickup"}
                        onChange={() =>
                          setCheckoutData((current) => ({ ...current, fulfilment: "pickup" }))
                        }
                      />
                      <div>
                        <strong>Pickup</strong>
                        <p>Collect from the store</p>
                      </div>
                      <span>{formatCurrency(deliveryFees.pickup)}</span>
                    </label>

                    <label className="fulfilment-card">
                      <input
                        type="radio"
                        name="fulfilment"
                        checked={checkoutData.fulfilment === "local"}
                        onChange={() =>
                          setCheckoutData((current) => ({ ...current, fulfilment: "local" }))
                        }
                      />
                      <div>
                        <strong>Delivery Local</strong>
                        <p>Within Gauteng</p>
                      </div>
                      <span>{formatCurrency(deliveryFees.local)}</span>
                    </label>

                    <label className="fulfilment-card">
                      <input
                        type="radio"
                        name="fulfilment"
                        checked={checkoutData.fulfilment === "outside"}
                        onChange={() =>
                          setCheckoutData((current) => ({ ...current, fulfilment: "outside" }))
                        }
                      />
                      <div>
                        <strong>Delivery Outside Gauteng</strong>
                        <p>Longer-distance dropoff</p>
                      </div>
                      <span>{formatCurrency(deliveryFees.outside)}</span>
                    </label>
                  </div>
                </div>

                <button type="button" className="button button-primary checkout-submit">
                  Proceed to payment
                </button>
                <div className="checkout-stripe-box checkout-span-2">
                  <p className="checkout-stripe-kicker">Stripe Test Mode</p>
                  <p className="checkout-stripe-copy">
                    Use your Stripe sandbox payment link for the client demo now, then replace it
                    with the live Stripe payment link when the site goes live.
                  </p>
                  <button type="button" className="button button-primary" onClick={handleStripeCheckout}>
                    Pay with Stripe Test
                  </button>
                </div>
              </form>

              <aside className="checkout-summary-card">
                {cartCheckout ? null : (
                  <img src={checkoutItem.image} alt={checkoutItem.title} className="checkout-image" />
                )}
                <div className="checkout-summary-body">
                  {cartCheckout ? (
                    <>
                      <h3>Order summary</h3>
                      <p>{cartItems.reduce((sum, item) => sum + item.quantity, 0)} item(s) in cart</p>
                      <div className="checkout-line-items">
                        {cartItems.map((item) => (
                          <div key={item.id}>
                            <span>
                              {item.title} x {item.quantity}
                            </span>
                            <strong>{formatCurrency(item.dailyRate * item.quantity)}</strong>
                          </div>
                        ))}
                        <div>
                          <span>Cart subtotal</span>
                          <strong>{formatCurrency(cartCheckoutSubtotal)}</strong>
                        </div>
                        <div>
                          <span>Delivery / Pickup</span>
                          <strong>{formatCurrency(checkoutDelivery)}</strong>
                        </div>
                        <div className="checkout-total">
                          <span>Total</span>
                          <strong>{formatCurrency(finalCheckoutTotal)}</strong>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3>{checkoutItem.title}</h3>
                      <p>
                        {checkoutItem.from} to {checkoutItem.to}
                      </p>

                      <div className="checkout-line-items">
                        <div>
                          <span>Price per day</span>
                          <strong>{formatCurrency(checkoutItem.dailyRate)}</strong>
                        </div>
                        <div>
                          <span>Quantity</span>
                          <strong>{checkoutItem.quantity}</strong>
                        </div>
                        <div>
                          <span>Days</span>
                          <strong>{checkoutDays}</strong>
                        </div>
                        <div>
                          <span>Rental total</span>
                          <strong>{formatCurrency(checkoutRental)}</strong>
                        </div>
                        <div>
                          <span>Delivery / Pickup</span>
                          <strong>{formatCurrency(checkoutDelivery)}</strong>
                        </div>
                        <div className="checkout-total">
                          <span>Total</span>
                          <strong>{formatCurrency(finalCheckoutTotal)}</strong>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </aside>
            </div>
          </section>
        </div>
      ) : null}

      {showSignup ? (
        <div className="booking-overlay" role="dialog" aria-modal="true" aria-labelledby="signup-title">
          <div className="signup-modal">
            <button type="button" className="booking-close" onClick={closeSignup} aria-label="Close signup popup">
              ×
            </button>

            <div className="signup-content">
              <div className="auth-header">
                <p className="eyebrow eyebrow-dark">Easy checkout</p>
                <h2 id="signup-title">{authMode === "signup" ? "Create your account" : "Welcome back"}</h2>
                <p className="booking-copy">
                  {authMode === "signup"
                    ? "Save your customer details once, then use them again during checkout for a faster booking process."
                    : "Sign in with your saved email and password to use your checkout details again."}
                </p>
              </div>

              <div className="auth-tabs">
                <button
                  type="button"
                  className={`auth-tab${authMode === "signup" ? " auth-tab-active" : ""}`}
                  onClick={() => setAuthMode("signup")}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  className={`auth-tab${authMode === "signin" ? " auth-tab-active" : ""}`}
                  onClick={() => setAuthMode("signin")}
                >
                  Sign In
                </button>
              </div>

              {authMode === "signup" ? (
                <div className="signup-form">
                  <label className="booking-field">
                    <span>Name</span>
                    <input
                      type="text"
                      value={signupData.firstName}
                      onChange={(event) =>
                        setSignupData((current) => ({ ...current, firstName: event.target.value }))
                      }
                    />
                  </label>

                  <label className="booking-field">
                    <span>Surname</span>
                    <input
                      type="text"
                      value={signupData.surname}
                      onChange={(event) =>
                        setSignupData((current) => ({ ...current, surname: event.target.value }))
                      }
                    />
                  </label>

                  <label className="booking-field signup-span-2">
                    <span>Address</span>
                    <input
                      type="text"
                      value={signupData.address}
                      onChange={(event) =>
                        setSignupData((current) => ({ ...current, address: event.target.value }))
                      }
                    />
                  </label>

                  <label className="booking-field">
                    <span>Email</span>
                    <input
                      type="email"
                      value={signupData.email}
                      onChange={(event) =>
                        setSignupData((current) => ({ ...current, email: event.target.value }))
                      }
                    />
                  </label>

                  <label className="booking-field">
                    <span>Password</span>
                    <input
                      type="password"
                      value={signupData.password}
                      onChange={(event) =>
                        setSignupData((current) => ({ ...current, password: event.target.value }))
                      }
                    />
                  </label>

                  <button type="button" className="button button-primary signup-span-2" onClick={handleSignup}>
                    Create Account
                  </button>
                </div>
              ) : (
                <div className="signin-form">
                  <label className="booking-field">
                    <span>Email</span>
                    <input
                      type="email"
                      value={signinData.email}
                      onChange={(event) =>
                        setSigninData((current) => ({ ...current, email: event.target.value }))
                      }
                    />
                  </label>

                  <label className="booking-field">
                    <span>Password</span>
                    <input
                      type="password"
                      value={signinData.password}
                      onChange={(event) =>
                        setSigninData((current) => ({ ...current, password: event.target.value }))
                      }
                    />
                  </label>

                  <button type="button" className="button button-primary signup-span-2" onClick={handleSignin}>
                    Sign In
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
