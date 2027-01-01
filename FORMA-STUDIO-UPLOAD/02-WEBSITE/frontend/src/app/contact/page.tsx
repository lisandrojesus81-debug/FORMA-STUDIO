import Contact from "@/components/ui/Contact";
import { Footer, Section } from "@/components/ui/Blocks";
import Navbar from "@/components/navigation/Navbar";
export const metadata={title:"Contact | FORMA Studio"};
export default function Page(){return <><Navbar/><main className="page"><Section title="Tell us about your project"><Contact/></Section></main><Footer/></>}
