import React from 'react';
import styled from 'styled-components';

const RiderLoading = () => {
  return (
    <StyledWrapper>
      <div>
        <div className="loader">
          <span><span /><span /><span /><span /></span>
          <div className="base">
            <span />
            <div className="face" />
          </div>
        </div>
        <div className="longfazers">
          <span /><span /><span /><span />
        </div>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  .loader {
    position: absolute;
    top: 50%;
    margin-left: -25px;
    left: 50%;
    animation: speeder 0.4s linear infinite;
  }
  .loader > span {
    height: 3px;
    width: 18px;
    background: #000;
    position: absolute;
    top: -10px;
    left: 30px;
    border-radius: 2px 10px 1px 0;
  }
  .base span {
    position: absolute;
    width: 0;
    height: 0;
    border-top: 3px solid transparent;
    border-right: 50px solid #000;
    border-bottom: 3px solid transparent;
  }
  .base span:before {
    content: "";
    height: 11px;
    width: 11px;
    border-radius: 50%;
    background: #000;
    position: absolute;
    right: -55px;
    top: -8px;
  }
  .base span:after {
    content: "";
    position: absolute;
    width: 0;
    height: 0;
    border-top: 0 solid transparent;
    border-right: 28px solid #000;
    border-bottom: 8px solid transparent;
    top: -8px;
    right: -49px;
  }
  .face {
    position: absolute;
    height: 6px;
    width: 10px;
    background: #000;
    border-radius: 20px 20px 0 0;
    transform: rotate(-40deg);
    right: -63px;
    top: -8px;
  }
  .face:after {
    content: "";
    height: 6px;
    width: 6px;
    background: #000;
    right: 2px;
    top: 4px;
    position: absolute;
    transform: rotate(40deg);
    transform-origin: 50% 50%;
    border-radius: 0 0 0 2px;
  }
  .loader > span > span:nth-child(1),
  .loader > span > span:nth-child(2),
  .loader > span > span:nth-child(3),
  .loader > span > span:nth-child(4) {
    width: 15px;
    height: 1px;
    background: #000;
    position: absolute;
    animation: fazer1 0.2s linear infinite;
  }
  .loader > span > span:nth-child(2) {
    top: 3px;
    animation: fazer2 0.4s linear infinite;
  }
  .loader > span > span:nth-child(3) {
    top: 1px;
    animation: fazer3 0.4s linear infinite;
    animation-delay: -1s;
  }
  .loader > span > span:nth-child(4) {
    top: 4px;
    animation: fazer4 1s linear infinite;
    animation-delay: -1s;
  }
  @keyframes fazer1 {
    0% { left: 0; }
    100% { left: -40px; opacity: 0; }
  }
  @keyframes fazer2 {
    0% { left: 0; }
    100% { left: -50px; opacity: 0; }
  }
  @keyframes fazer3 {
    0% { left: 0; }
    100% { left: -25px; opacity: 0; }
  }
  @keyframes fazer4 {
    0% { left: 0; }
    100% { left: -75px; opacity: 0; }
  }
  @keyframes speeder {
    0% { transform: translate(2px, 1px) rotate(0deg); }
    10% { transform: translate(-1px, -3px) rotate(-1deg); }
    20% { transform: translate(-2px, 0px) rotate(1deg); }
    30% { transform: translate(1px, 2px) rotate(0deg); }
    40% { transform: translate(1px, -1px) rotate(1deg); }
    50% { transform: translate(-1px, 3px) rotate(-1deg); }
    60% { transform: translate(-1px, 1px) rotate(0deg); }
    70% { transform: translate(3px, 1px) rotate(-1deg); }
    80% { transform: translate(-2px, -1px) rotate(1deg); }
    90% { transform: translate(2px, 1px) rotate(0deg); }
    100% { transform: translate(1px, -2px) rotate(-1deg); }
  }
  .longfazers {
    position: absolute;
    width: 100%;
    height: 100%;
  }
  .longfazers span {
    position: absolute;
    height: 1px;
    width: 10%;
    background: #000;
  }
  .longfazers span:nth-child(1) {
    top: 20%;
    animation: lf 0.6s linear infinite;
    animation-delay: -5s;
  }
  .longfazers span:nth-child(2) {
    top: 40%;
    animation: lf2 0.8s linear infinite;
    animation-delay: -1s;
  }
  .longfazers span:nth-child(3) {
    top: 60%;
    animation: lf3 0.6s linear infinite;
  }
  .longfazers span:nth-child(4) {
    top: 80%;
    animation: lf4 0.5s linear infinite;
    animation-delay: -3s;
  }
  @keyframes lf {
    0% { left: 200%; }
    100% { left: -200%; opacity: 0; }
  }
  @keyframes lf2 {
    0% { left: 200%; }
    100% { left: -200%; opacity: 0; }
  }
  @keyframes lf3 {
    0% { left: 200%; }
    100% { left: -100%; opacity: 0; }
  }
  @keyframes lf4 {
    0% { left: 200%; }
    100% { left: -100%; opacity: 0; }
  }
`;

export default RiderLoading;