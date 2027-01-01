import React, { useMemo } from "react";
import { GbaBar } from "../kaiju/KaijuHome.jsx";
import { CoinIcon } from "../../components/CoinIcon.jsx";
import { computeCoins } from "../../logic/coins.js";

// The shop: coins will buy new kaiju, kaiju items and cosmetics. Not open yet.
export function ShopScreen({ S }) {
  const coins = useMemo(() => computeCoins(S).balance, [S]);
  const desk = S.settings.layout === "desktop";
  return (
    <div className={"kj-gba me-gba shop-gba" + (desk ? " desk" : "")}>
      <GbaBar
        title="SHOP"
        tab
        menu
        right={
          <span className="shop-coins" aria-label={`${coins.toLocaleString()} coins`}>
            <CoinIcon size={14} />
            {coins.toLocaleString()}
          </span>
        }
      />
      <div className="gba-win shop-soon">
        <h2>COMING SOON</h2>
        <p>
          Spend the coins you earn from sets, achievements and medals on new
          kaiju, items for your team and cosmetics.
        </p>
        <div className="shop-bal">
          <CoinIcon size={20} />
          <b>{coins.toLocaleString()}</b>
          <span>coins saved</span>
        </div>
      </div>
    </div>
  );
}
