import { ImageResponse } from "next/og"
import { removeOptionsFromUrl } from "utils/product-options-utils"
import { getProduct } from "lib/algolia"
import { env } from "env.mjs"

export const revalidate = 86400
export const dynamic = "force-dynamic" // Only called by social media crawlers

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = "image/png"

export default async function Image({ params: { slug } }: { params: { slug: string } }) {
  const interRegular = fetch(new URL("https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff")).then((res) => res.arrayBuffer())
  const pokemonFont = fetch(new URL(`${env.LIVE_URL || "http://localhost:3000"}/fonts/Pokemon.ttf`)).then((res) => res.arrayBuffer())

  const product = await getProduct(removeOptionsFromUrl(slug))

  return new ImageResponse(
    (
      <div
        style={{
          border: "10px solid #3b4cca",
          display: "flex",
          height: "100%",
          width: "100%",
          fontWeight: 400,
          background: "#d2def1",
        }}
      >
        <div
          style={{
            left: 120,
            top: 40,
            position: "absolute",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "380px",
            height: "430px",
            backgroundColor: "white",
            border: "4px solid #3b4cca",
          }}
        >
          <img src={product?.featuredImage?.url} width={280} height={280} style={{ objectFit: "contain" }} />
        </div>
        <div
          style={{
            left: 120,
            top: 490,
            position: "absolute",
            display: "flex",
            width: "380px",
            height: "80px",
          }}
        >
          {product?.images
            ?.slice(0, 4)
            ?.map((image, idx) => (
              <img
                key={idx}
                style={{
                  marginLeft: idx !== 0 ? "10px" : "0px",
                  backgroundColor: "white",
                  border: "3px solid #3b4cca",
                  padding: "5px",
                }}
                src={image.url}
                width={85}
                height={80}
              />
            ))}
        </div>

        <div
          style={{
            height: "145px",
            overflow: "hidden",
            maxWidth: "450px",
            fontFamily: "Pokemon",
            fontWeight: 400,
            fontSize: "48px",
            lineHeight: 1,
            position: "absolute",
            left: 600,
            top: 40,
            letterSpacing: "0.02em",
            color: "#3b4cca",
          }}
        >
          {product?.title}
        </div>

        <div
          style={{
            height: "180px",
            overflow: "hidden",
            maxWidth: "500px",
            fontWeight: 400,
            fontSize: "21px",
            position: "absolute",
            left: 600,
            color: "#565656",
            top: 230,
          }}
        >
          {product?.description}
        </div>
        <div
          style={{
            fontFamily: "Pokemon",
            fontSize: "70px",
            fontWeight: 400,
            lineHeight: 1,
            position: "absolute",
            left: 600,
            bottom: 60,
            textAlign: "left",
            letterSpacing: "0.02em",
            color: "#ffde00",
            textShadow: "3px 3px 0px #3b4cca",
          }}
        >
          {product?.priceRange.minVariantPrice.amount + " " + product?.priceRange.minVariantPrice.currencyCode}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Inter",
          data: await interRegular,
          style: "normal",
          weight: 400,
        },
        {
          name: "Pokemon",
          data: await pokemonFont,
          style: "normal",
          weight: 400,
        },
      ],
    }
  )
}
