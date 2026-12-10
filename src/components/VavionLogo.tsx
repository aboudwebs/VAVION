import React from "react";

export default function VavionLogo() {
  return (
    <svg className="art-core__logo" viewBox="0 0 720 520" role="img" aria-label="VAVION DEVELOPMENT" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="logo-split" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#f07832" /><stop offset="43%" stopColor="#f07832" /><stop offset="44%" stopColor="#080808" /><stop offset="100%" stopColor="#080808" /></linearGradient></defs>
      <g className="vavion-mark">
        <path className="logo-orange" d="M92 28H210Q195 42 204 62L282 244Q267 224 254 201L102 45Q96 37 92 28Z" />
        <path className="logo-black" d="M354 28H402L285 246H252Z" />
        <path className="logo-orange" d="M426 28L463 28L330 246H285Z" />
        <path className="logo-black" d="M426 28L464 28L584 246H532Z" />
        <path className="logo-black" d="M432 178H474L491 211H416Z" />
        <path className="logo-orange" d="M420 178H458L474 211H405Z" />
      </g>
      <text className="logo-word" x="360" y="365" textAnchor="middle">
        <tspan className="logo-split">V</tspan><tspan className="logo-split">A</tspan><tspan className="logo-black">VION</tspan>
      </text>
      <text className="logo-subtitle" x="360" y="432" textAnchor="middle">DEVELOPMENT</text>
    </svg>
  );
}
