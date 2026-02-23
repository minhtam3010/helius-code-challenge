import { useEffect, useMemo, useRef, useState } from "react";
import { usePrices, type PriceInterface } from "./hooks/usePrices";
import { Bounce, toast, ToastContainer } from "react-toastify";

function App() {
  const { data: prices, loading } = usePrices();

  const [currency, setCurrency] = useState<PriceInterface>();
  const [convertCurrency, setConvertCurrency] = useState<PriceInterface>();

  const [amount, setAmount] = useState("1.00000000");
  const [convert, setConvert] = useState("1.0000");
  const [errorMessage, setErrorMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isOpenConvert, setIsOpenConvert] = useState(false);
  const [buttonLoading, setButtonLoading] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);

  const mostCommonPrices = useMemo(() => {
    return prices?.slice(0, 3);
  }, [prices]);

  // Helper to handle keyboard restrictions
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 1. Block scientific notation and math symbols
    if (["e", "E", "+", "-"].includes(e.key)) {
      e.preventDefault();
    }
    // 2. Block all letters (a-z) to prevent visual trash in the UI
    if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
      e.preventDefault();
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    const nextValue = e.target.value;
    const nativeEvent = e.nativeEvent as InputEvent;
    const isDeletion = [
      "deleteContentBackward",
      "deleteContentForward",
      "deleteWordBackward",
      "deleteWordForward",
      "deleteSoftLineBackward",
    ].includes(nativeEvent.inputType);

    // Regex guard for valid numbers and decimals
    if (nextValue !== "" && /^\d*\.?\d*$/.test(nextValue)) {
      if (amount === "0") {
        setAmount(nextValue?.split("")?.slice(1)?.join(""));
      } else {
        setAmount(nextValue);
      }
    } else if (nextValue === "") {
      if (!isDeletion) {
        setErrorMessage("Invalid number");
        setAmount(amount);
      } else {
        setAmount("0");
      }
    }
  };

  function convertCurrencyFunc(amount: string, price: number) {
    try {
      const parsedAmount = parseFloat(amount);

      // Check if the input is empty or not a valid number
      if (isNaN(parsedAmount) || amount == "") {
        return "0.0000";
      }
      return (parsedAmount * price).toString();
    } catch {
      return "0.0000";
    }
  }

  function clickButton(message: string, type: "buy" | "sell") {
    if (buttonLoading) return;

    setButtonLoading(type);
    setTimeout(() => {
      toast(message);
      setButtonLoading("");
    }, 1500);
  }

  useEffect(() => {
    setCurrency(prices?.[0]);
    setConvertCurrency(prices?.[1]);
  }, [prices]);

  useEffect(() => {
    setConvert(
      convertCurrencyFunc(
        amount,
        (currency?.price ?? 0) / (convertCurrency?.price ?? 1),
      ),
    );
  }, [amount, currency, convertCurrency]);

  useEffect(() => {
    if (isNaN(parseFloat(amount)) && amount !== "") {
      setErrorMessage("Invalid number");
    } else if (isNaN(parseFloat(amount)) && amount == "") {
      setErrorMessage("Please input number");
    } else if (!isNaN(parseFloat(amount))) {
      setErrorMessage("");
    }
  }, [amount]);

  useEffect(() => {
    // Function to handle the click
    const handleOutsideClick = (event: MouseEvent) => {
      // If the ref exists and the click target is NOT inside the ref
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsOpenConvert(false);
      }
    };

    // Attach the listener to the whole document
    document.addEventListener("mousedown", handleOutsideClick);

    // Clean up the listener when the component unmounts
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        paddingTop: "20px",
      }}
    >
      <div>
        <ToastContainer
          position="top-right"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
          transition={Bounce}
        />
        <div
          style={{
            display: "flex",

            alignItems: "center",
            gap: "5px",
          }}
        >
          <img
            src="https://img.icons8.com/?size=100&id=81068&format=png&color=000000"
            style={{
              width: "25px",
              height: "25px",
            }}
          />
          <p style={{ lineHeight: 0 }}>Currency Exchange</p>
        </div>

        {loading ? (
          <>
            <div
              style={{
                width: "100%",
                minWidth: "300px",
                height: "150px",
                borderRadius: "12px",
                marginTop: "10px",
                // 1. Create the Shimmer Gradient
                background:
                  "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
                backgroundSize: "200% 100%",
                // 2. Define the Animation inline
                animation: "shimmer 1.5s infinite linear",
              }}
            />
            <p
              style={{
                fontSize: "12px",
                fontStyle: "italic",
                color: "gray",
                margin: "10px 0",
                marginTop: "20px",
              }}
            >
              Most Common Currency Used
            </p>
            <div
              style={{
                width: "100%",
                minWidth: "300px",
                height: "150px",
                borderRadius: "12px",
                marginTop: "10px",
                // 1. Create the Shimmer Gradient
                background:
                  "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
                backgroundSize: "200% 100%",
                // 2. Define the Animation inline
                animation: "shimmer 1.5s infinite linear",
              }}
            />
          </>
        ) : (
          <>
            <div
              style={{
                minHeight: "80px",
                background: "white",
                width: "100%",
                padding: "10px",
                borderRadius: "12px",
                marginTop: "10px",
                position: "relative",
              }}
            >
              {/* INPUT SECTION */}
              <div
                style={{
                  background: "#fff9db",
                  padding: "15px 5px",
                  borderRadius: "12px",
                  position: "relative",
                }}
              >
                <p
                  style={{
                    fontSize: "12px",
                    textAlign: "center",
                    marginBottom: "5px",
                  }}
                >
                  Your Amount
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center", // This centers the whole group
                    fontSize: "20px",
                  }}
                >
                  <img
                    src={`/assets/currency-icon/${currency?.currency}.svg`}
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                    }}
                    onError={(e) => {
                      // Replaces the broken path with a local or remote generic icon
                      (e.target as HTMLImageElement).src =
                        "https://img.icons8.com/?size=100&id=81068&format=png&color=000000";
                    }}
                  />
                  <input
                    style={{
                      outline: "none",
                      border: "none",
                      // Fixed width allows the parent's justify-content: center to work
                      width: "180px",
                      fontSize: "20px",
                      textAlign: "left",
                      paddingLeft: "4px",
                      background: "transparent",
                      fontWeight: "bold",
                      fontFamily: "monospace",
                    }}
                    placeholder="0"
                    // type="number"
                    step="any"
                    inputMode="decimal"
                    onKeyDown={handleKeyDown}
                    onChange={handleInputChange}
                    value={amount}
                  />
                </div>

                <div
                  style={{
                    position: "absolute",
                    top: "0",
                    right: "0",
                  }}
                >
                  {/* Trigger Header */}
                  <div
                    onClick={() => setIsOpen(!isOpen)}
                    style={{
                      background: "#fff9db",
                      padding: "2px 5px",
                      borderRadius: "12px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      cursor: "pointer",
                      fontWeight: "bold",
                      gap: "2px",
                      border: "1px solid #ddd",
                      marginTop: "5px",
                      marginRight: "5px",
                    }}
                  >
                    <img
                      src={`/assets/currency-icon/${currency?.currency}.svg`}
                      style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                      }}
                      onError={(e) => {
                        // Replaces the broken path with a local or remote generic icon
                        (e.target as HTMLImageElement).src =
                          "https://img.icons8.com/?size=100&id=81068&format=png&color=000000";
                      }}
                    />
                    <span
                      style={{
                        fontSize: "12px",
                      }}
                    >
                      {isOpen ? "▲" : "▼"}
                    </span>
                  </div>

                  {/* Options List (The "Accordion" part) */}
                  {isOpen && (
                    <div
                      style={{
                        position: "absolute",
                        top: "110%",
                        width: "130px",
                        left: "-50px",
                        right: 0,
                        background: "white",
                        borderRadius: "12px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        zIndex: 10,
                        maxHeight: "200px",
                        overflowY: "auto",
                      }}
                      ref={containerRef}
                    >
                      {prices?.map((opt) => (
                        <div
                          key={opt.currency}
                          onClick={() => {
                            setCurrency(opt);
                          }}
                          style={{
                            padding: "10px 15px",
                            cursor: "pointer",
                            borderBottom: "1px solid #f0f0f0",
                            background:
                              opt?.currency === currency?.currency &&
                              opt?.price === currency?.price
                                ? "#eee"
                                : "",
                            fontSize: "12px",
                          }}
                          onMouseEnter={(e) =>
                            ((e.target as HTMLElement).style.background =
                              "#fff9db")
                          }
                          onMouseLeave={(e) =>
                            ((e.target as HTMLElement).style.background = !(
                              opt?.currency === currency?.currency &&
                              opt?.price === currency?.price
                            )
                              ? "transparent"
                              : "#eee")
                          }
                        >
                          {opt.currency}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* SWAP ICON */}
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "55px",
                  height: "30px",
                  background: "white",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: "-10px",
                  borderRadius: "50%",
                  zIndex: 2,
                  cursor: "pointer",
                }}
                onClick={() => {
                  const swap = currency;
                  setCurrency(convertCurrency);
                  setConvertCurrency(swap);
                }}
              >
                <img
                  src="https://img.icons8.com/?size=100&id=tvt5QFeIeyrB&format=png&color=000000"
                  style={{ width: "20px", height: "20px" }}
                  alt="swap"
                />
              </div>

              {/* RECEIVE SECTION */}
              <div
                style={{
                  background: "#fff9db",
                  padding: "15px",
                  borderRadius: "12px",
                  marginTop: "10px",
                  position: "relative",
                }}
              >
                <p
                  style={{
                    fontSize: "12px",
                    textAlign: "center",
                    marginBottom: "5px",
                  }}
                >
                  Receive
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                  }}
                >
                  <img
                    src={`/assets/currency-icon/${convertCurrency?.currency}.svg`}
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                    }}
                    onError={(e) => {
                      // Replaces the broken path with a local or remote generic icon
                      (e.target as HTMLImageElement).src =
                        "https://img.icons8.com/?size=100&id=81068&format=png&color=000000";
                    }}
                  />

                  <input
                    style={{
                      outline: "none",
                      border: "none",
                      width: "100%", // Match width to top input for visual balance
                      fontSize: "20px",
                      textAlign: "left",
                      paddingLeft: "4px",
                      background: "transparent",
                      fontWeight: "bold",
                      pointerEvents: "none",
                      maxWidth: "230px",
                      fontFamily: "monospace",
                    }}
                    placeholder="0"
                    value={convert}
                    readOnly
                  />
                </div>

                <div
                  style={{
                    position: "absolute",
                    top: "0",
                    right: "0",
                  }}
                >
                  {/* Trigger Header */}
                  <div
                    onClick={() => setIsOpenConvert(!isOpenConvert)}
                    style={{
                      background: "#fff9db",
                      padding: "2px 5px",
                      borderRadius: "12px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      cursor: "pointer",
                      fontWeight: "bold",
                      gap: "2px",
                      border: "1px solid #ddd",
                      marginTop: "5px",
                      marginRight: "5px",
                    }}
                  >
                    <img
                      src={`/assets/currency-icon/${convertCurrency?.currency}.svg`}
                      style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                      }}
                      onError={(e) => {
                        // Replaces the broken path with a local or remote generic icon
                        (e.target as HTMLImageElement).src =
                          "https://img.icons8.com/?size=100&id=81068&format=png&color=000000";
                      }}
                    />
                    <span
                      style={{
                        fontSize: "12px",
                      }}
                    >
                      {isOpenConvert ? "▲" : "▼"}
                    </span>
                  </div>

                  {/* Options List (The "Accordion" part) */}
                  {isOpenConvert && (
                    <div
                      style={{
                        position: "absolute",
                        top: "110%",
                        width: "130px",
                        left: "-50px",
                        right: 0,
                        background: "white",
                        borderRadius: "12px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        zIndex: 10,
                        maxHeight: "200px",
                        overflowY: "auto",
                      }}
                      ref={containerRef}
                    >
                      {prices?.map((opt) => (
                        <div
                          key={opt.currency}
                          onClick={() => {
                            // onSelect(opt);
                            setConvertCurrency(opt);
                          }}
                          style={{
                            padding: "10px 15px",
                            cursor: "pointer",
                            borderBottom: "1px solid #f0f0f0",
                            background:
                              opt?.currency === convertCurrency?.currency &&
                              opt?.price === convertCurrency?.price
                                ? "#eee"
                                : "",
                            fontSize: "12px",
                          }}
                          onMouseEnter={(e) =>
                            ((e.target as HTMLElement).style.background =
                              "#fff9db")
                          }
                          onMouseLeave={(e) =>
                            ((e.target as HTMLElement).style.background = !(
                              opt?.currency === convertCurrency?.currency &&
                              opt?.price === convertCurrency?.price
                            )
                              ? "transparent"
                              : "#eee")
                          }
                        >
                          {opt.currency}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <p
                style={{
                  color: "red",
                }}
              >
                {errorMessage}
              </p>

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "10px",
                  marginTop: "10px",
                }}
              >
                {/* BUY BUTTON */}
                <button
                  onMouseDown={(e) => {
                    e.currentTarget.style.borderBottomWidth = "2px";
                    e.currentTarget.style.transform = "translateY(1px)";
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.borderBottomWidth = "3px";
                    e.currentTarget.style.transform = "translateY(0px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderBottomWidth = "3px";
                    e.currentTarget.style.transform = "translateY(0px)";
                  }}
                  onClick={() => {
                    clickButton("Buy successfully", "buy");
                  }}
                  style={{
                    background: "#228be6",
                    border: "2px solid #228be6",
                    borderBottom: "3px solid #1971c2",
                    borderRadius: "5px",
                    width: "80px",
                    height: "28px",
                    cursor: "pointer",
                    transition: "all 0.05s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  disabled={buttonLoading !== ""}
                >
                  {buttonLoading === "buy" ? (
                    <div
                      style={{
                        width: "14px",
                        height: "14px",
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTop: "2px solid white",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }}
                    />
                  ) : (
                    <p
                      style={{
                        color: "white",
                        margin: 0,
                        fontWeight: "bold",
                        fontSize: "12px",
                      }}
                    >
                      Buy
                    </p>
                  )}
                </button>

                {/* SELL BUTTON */}
                <button
                  onMouseDown={(e) => {
                    e.currentTarget.style.borderBottomWidth = "2px";
                    e.currentTarget.style.transform = "translateY(1px)";
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.borderBottomWidth = "3px";
                    e.currentTarget.style.transform = "translateY(0px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderBottomWidth = "3px";
                    e.currentTarget.style.transform = "translateY(0px)";
                  }}
                  onClick={() => {
                    clickButton("Sell successfully", "sell");
                  }}
                  style={{
                    background: "#fa5252",
                    border: "2px solid #fa5252",
                    borderBottom: "3px solid #e03131",
                    borderRadius: "5px",
                    width: "80px",
                    height: "28px",
                    cursor: "pointer",
                    transition: "all 0.05s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  disabled={buttonLoading !== ""}
                >
                  {buttonLoading === "sell" ? (
                    <div
                      style={{
                        width: "14px",
                        height: "14px",
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTop: "2px solid white",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }}
                    />
                  ) : (
                    <p
                      style={{
                        color: "white",
                        margin: 0,
                        fontWeight: "bold",
                        fontSize: "12px",
                      }}
                    >
                      Sell
                    </p>
                  )}
                </button>
              </div>
            </div>

            <p
              style={{
                fontSize: "12px",
                fontStyle: "italic",
                color: "gray",
                margin: "10px 0",
                marginTop: "20px",
              }}
            >
              Most Common Currency Used
            </p>
            {mostCommonPrices?.map((v) => {
              return (
                <div
                  key={v?.currency} // Move key to the outermost element
                  style={{
                    display: "flex",
                    justifyContent: "space-between", // Pushes content to the edges
                    alignItems: "center",
                    background: "white",
                    padding: "16px 20px", // Increase horizontal padding for better look
                    marginBottom: "10px",
                    borderRadius: "12px",
                    width: "100%",
                  }}
                >
                  {/* LEFT SECTION: Currency */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      flex: "0 0 120px", // Forces this section to always be 120px wide
                    }}
                  >
                    <img
                      src={`/assets/currency-icon/${v?.currency}.svg`}
                      style={{ width: "32px", height: "32px" }}
                    />
                    <p style={{ fontSize: "14px", fontWeight: "bold" }}>
                      {v?.currency}
                    </p>
                  </div>

                  {/* RIGHT SECTION: Price */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      textAlign: "right",
                    }}
                  >
                    <img
                      src="https://img.icons8.com/?size=100&id=81068&format=png&color=000000"
                      style={{ width: "15px", height: "15px" }}
                    />
                    <p
                      style={{
                        fontSize: "14px",
                        fontWeight: "500",
                        fontFamily: "monospace",
                      }}
                    >
                      {convertCurrencyFunc(
                        amount,
                        (currency?.price ?? 0) / (v?.price ?? 1),
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </>
        )}

        <style>
          {`
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
      @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `}
        </style>
      </div>
    </div>
  );
}

export default App;
