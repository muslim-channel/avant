import { getTags } from "@/metaTag";
import HomePage from "../pageComponents/homePage";

export const metadata = getTags({
    title: "AVANT SERURITY LIMITED",
    description: "Your solution to a better life",
    imageUrl: ""
})

export default function Home() {
    return (
        <HomePage />
    );
}
