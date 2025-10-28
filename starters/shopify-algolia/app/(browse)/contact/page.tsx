import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Contact Us | PokéHollow",
  description: "Get in touch with PokéHollow for any questions about Pokémon TCG products",
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-8">
        <div className="space-y-4 text-center">
          <h1 className="text-pokemon-logo text-4xl uppercase sm:text-5xl">
            Contact Us
          </h1>
          <p className="text-lg font-bold text-[#3b4cca]">
            Have questions about Pokémon TCG? We&apos;re here to help!
          </p>
        </div>

        <div className="rounded-lg border-4 border-[#3b4cca] bg-white p-8 shadow-[8px_8px_0px_0px_#3b4cca]">
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-black uppercase text-[#3b4cca]">
                ⚡ Get In Touch
              </h2>
              <p className="text-foreground">
                For any inquiries about products, orders, or general questions, feel free to reach out to us:
              </p>
            </div>

            <div className="space-y-4">
              <a
                href="mailto:zkkylenoome@gmail.com"
                className="inline-flex items-center gap-2 rounded-md border-4 border-[#3b4cca] bg-[#ffde00] px-6 py-3 text-lg font-black uppercase text-[#3b4cca] shadow-[4px_4px_0px_0px_#3b4cca] transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#3b4cca]"
              >
                📧 zkkylenoome@gmail.com
              </a>

              <div className="space-y-2 pt-4">
                <h3 className="text-xl font-black uppercase text-[#3b4cca]">
                  What We Can Help With:
                </h3>
                <ul className="space-y-2 text-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-[#ffde00]">⚡</span>
                    <span>Product availability and pricing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#ffde00]">⚡</span>
                    <span>Order status and shipping information</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#ffde00]">⚡</span>
                    <span>Card authenticity and condition questions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#ffde00]">⚡</span>
                    <span>Special requests and bulk orders</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#ffde00]">⚡</span>
                    <span>General Pokémon TCG inquiries</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="border-t-2 border-[#3b4cca]/20 pt-6">
              <p className="text-sm text-muted-foreground">
                We typically respond within 24-48 hours. Thank you for your interest in PokéHollow!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

