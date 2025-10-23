"use client";

import React from "react";

export default function Ctext(props) {
  return (
    <h5
      style={{
        color: props.color ? props.color : "black",
        fontSize: props.fontSize,
        fontWeight: props.fontWeight,
        fontFamily: props.fontFamily,
        fontStyle: props.fontStyle,
        marginTop: props.top,
        whiteSpace: props.whiteSpace,
        backgroundColor: props.backgroundColor,
        width: props.width,
        overflow: props.overflow,
        textOverflow: props.textOverflow,
        maxWidth: props.maxWidth,
        maxLines: props.maxLines,
        display: props.display,
        WebkitLineClamp: props.WebkitLineClamp,
        WebkitBoxOrient: props.WebkitBoxOrient,
        minHeight: props.minHeight,
        wordBreak: props.wordBreak,
        letterSpacing: props.letterSpacing
      }}
      className={props.className}
    >
      {props.text}
    </h5>
  );
}
