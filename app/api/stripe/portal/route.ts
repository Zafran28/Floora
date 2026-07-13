import { NextResponse } from "next/server";
import { stripe } from "@/libs/stripe";


export async function POST(req: Request) {


  try {


    const {
      customerId
    } = await req.json();



    if (!customerId) {

      return NextResponse.json(
        {
          error: "Missing customer id"
        },
        {
          status: 400
        }
      );

    }



    const portalSession =
      await stripe.billingPortal.sessions.create({

        customer: customerId,


        return_url:
          `${process.env.NEXT_PUBLIC_SITE_URL}/account`,

      });



    return NextResponse.json({

      url: portalSession.url,

    });



  } catch (error: any) {


    console.log(
      "Stripe portal error:",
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