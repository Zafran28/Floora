import { NextResponse } from "next/server";
import { stripe } from "@/libs/stripe";


export async function POST(req: Request) {

  try {

    const {
      priceId,
      email,
      userId
    } = await req.json();



    if (!priceId || !email || !userId) {

      return NextResponse.json(
        {
          error: "Missing required data"
        },
        {
          status: 400
        }
      );

    }



    const session =
      await stripe.checkout.sessions.create({

        mode: "subscription",


        customer_email: email,


        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],



        subscription_data: {

          metadata: {
            userId: userId,
          },

        },



        metadata: {
          userId: userId,
        },



        success_url:
          `${process.env.NEXT_PUBLIC_SITE_URL}/account?success=true`,



        cancel_url:
          `${process.env.NEXT_PUBLIC_SITE_URL}/pricing`,


      });



    return NextResponse.json({

      url: session.url,

    });



  } catch (error: any) {


    console.log(
      "Stripe checkout error:",
      error
    );


    return NextResponse.json(
      {
        error: error.message,
      },
      {
        status: 500,
      }
    );


  }

}