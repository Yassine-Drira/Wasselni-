
export const getCheckoutSession = async(req , res) => {
    try{
        console.log("nnn")
        const url="https://sandbox.paymee.tn/api/v2/payments/create"
        const payload =  {          
        amount: req.body.amount,
        note: "Order #123",
        first_name: "John",
        last_name: "Doe",
        email: "test@paymee.tn",
        phone: "+21611222333",
        return_url: "https://localhost:4200/dashboard",
        cancel_url: "https://www.cancel_url.tn",
        webhook_url: "https://www.webhook_url.tn",
        order_id: "244557"
    }
                    console.log("1")

        const response = await fetch(url , {
            method: "POST",
            body: JSON.stringify(payload),
            headers:{
                'Content-Type': 'application/json',
                'Authorization': "Token "+process.env.API_KEY_PAYMEE
            }
        })
        console.log("2")
        const resData = await response.json()

        res.json({
            status: 'success',
            result: resData
        })
        console.log(resData)
    }catch(err){
        console.log(err)
        res.status(400).json({
            status: 'fail',
            message: err
        })
    }
            console.log("3")

}
export const verifyPaymentStatus = async(req,res)=>{

}