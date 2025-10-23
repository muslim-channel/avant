import React from "react";
import { Shimmer } from "react-shimmer";

export default function TableShimmer(props) {
    return (
        <>
            {[...Array(props.rows)].map((_, rowIndex) => (
                <tr key={rowIndex}>
                    {[...Array(props.length)].map((_, colIndex) => (
                        <td key={colIndex}>
                            <div className="mt-2" style={{ borderRadius: "8px", height: "40px", overflow: "hidden", position: "relative" }}>
                                <Shimmer
                                    title={false}
                                    style={{ borderRadius: "10px" }}
                                    className="w-100"
                                />
                            </div>
                        </td>
                    ))}
                </tr>
            ))}
        </>
    );
}