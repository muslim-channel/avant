import React from "react";
import { Shimmer } from "react-shimmer";

export default function TableShimmer(props) {
    return (
        [...Array(props.rows)].map((_, index) => (
            <tr key={index}>
                {[...Array(props.length)].map((_, index) => (
                    <td key={index}>
                        <div className="mt-2" style={{ borderRadius: "8px", height: "40px", overflow: "hidden", position: "relative" }}>
                            <Shimmer
                                key={index}
                                title={false}
                                style={{ borderRadius: "10px" }}
                                className="w-100"
                            >
                            </Shimmer>
                        </div>
                    </td>
                ))}
            </tr>
        ))
    );
}
