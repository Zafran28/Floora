import { createContext, useContext, useEffect, useState } from "react"
import {Subscription, UserDetails} from "@/types"
import { useSessionContext, useUser as useSupaUser } from "@supabase/auth-helpers-react";
import { User } from "@supabase/auth-helpers-nextjs"
import { MdSubscriptions } from "react-icons/md";

type UserContextType = {
    accessToken: string | null;
    user : User | null;
    userDetails : UserDetails | null;
    isLoading : boolean;
    subcription : Subscription | null;
};


export const UserContext = createContext<UserContextType  | undefined>(
    undefined
);

export interface Props{

    // Like it can be general prop name

    [propName: string]: any;
}

export const MyUserContextProvider = (props : Props) => {
        const {
            session, 
            isLoading: isUserLoading, 
            supabaseClient : supabase,
        } = useSessionContext ();

const user = useSupaUser();

const accessToken = session?.access_token ?? null

const [isLoadingData, setisLoadingData] = useState(false)
const [userDetails, setUserDetails] = useState<UserDetails | null>(null)
const [subcription, setSubcription] = useState<Subscription | null>(null)

// function to fetch the user details 
const getUserDetails = () => supabase.from("users").select("*").single()

// function to fetch the subcription details
const getSubcription = () => 
    supabase.from("subscriptions")
    .select("*, prices(*, products(*))")
    .in("status", ["trialing", "active"])
    .single()

    useEffect(() => {
        if(user && isLoadingData && !userDetails &&  !subcription){
            setisLoadingData(true)

            Promise.allSettled([getUserDetails(), getSubcription()]).then(results =>{
                const userDetailsPromise = results[0]
                const subcriptionDetailPromise = results[1]

                if (userDetailsPromise.status === "fulfilled"){
                    setUserDetails(userDetailsPromise.value.data.UserDetails)
                }
                if (subcriptionDetailPromise.status ==="fulfilled"){
                    setSubcription(subcriptionDetailPromise.value.data as Subscription)
                }
                setisLoadingData(false)
            }
        );


        }else if(!user && !isLoadingData && !isUserLoading){
            setUserDetails(null)
            setSubcription(null)
        }
    }, [user, isUserLoading])


    const value= {
        accessToken,
        user,
        userDetails,
        isLoading: isUserLoading || isLoadingData,
        subcription
    }

    return <UserContext.Provider value={value} {...props} />;

};

export const useUser = () => {
    const context = useContext(UserContext);

    if(context === undefined){
        throw new Error("useUser must be used tihin a MyUserContextProvider")
    }

    return context;
}