
// import { cookies } from "next/headers";
// import { redirect } from "next/navigation";
// export default function HomePage() {
//  const token = cookies().get("token");

//   if (token) {
//     redirect("/en/dashboard");
//   } else {
//     redirect("/en/login");
//   }
// }
export default function HomePage() {
  return null; // مش Loading..., مفيش flicker
}
