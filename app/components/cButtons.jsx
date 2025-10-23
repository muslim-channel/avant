"use client";

import React from "react";

export default function CButton(props) {
  return (
    <button
      type={props.type}
      data-bs-dismiss={props.dataBsDismiss}
      data-bs-toggle={props.dataBsToggle}
      data-bs-target={props.dataBsTarget}
      style={{
        color: props.color ? props.color : "black",
        fontSize: props.fontSize,
        fontWeight: props.fontWeight,
        fontFamily: props.fontFamily,
        marginTop: props.top,
        borderRadius: (props.borderRadius)?props.borderRadius:"8px",
        // borderRadius: "8px",
        padding: props.padding,
        border: (props.border)?props.border:"none",
        transition: props.transition,
        height:props.height,
        width:props.width,
        backgroundColor:props.bgColor,
        lineHeight: props.lineHeight,
        whiteSpace: props.whiteSpace,
        letterSpacing: props.letterSpacing,
      }}
      className={`cButton ${props.className}`}
      data-animation={props.dataAnimation}
      onClick={props.handleClick}
    >
      {props.icon1}
      {props.text}
      {props.icon}
    </button>
  );
}
