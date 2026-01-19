
export const getCheckoutSession = async(req , res) => {
    try{
        console.log("nnn")
        const url = "https://api.sandbox.konnect.network/api/v2/payments/init-payment"
        const payload =  {
            receiverWalletId: process.env.WALLET_ID,
            amount : req.body.amount,
            description: req.body.description,
            acceptedPaymentMethods: ["e-DINAR","flouci"],
            successUrl: "http://localhost:3000/payment?start_time=${req.query.start_time}&end_time=${req.query.end_time}&numTable=${req.query.numTable}&date=${req.query.date}",
            failUrl: "http://localhost:3000/#/payment?start_time=${req.query.start_time}&end_time=${req.query.end_time}&numTable=${req.query.numTable}",
        }
                console.log("1")

        const response = await fetch(url , {
            method: "POST",
            body: JSON.stringify(payload),
            headers:{
                'Content-Type': 'application/json',
                'x-api-key': process.env.API_KEY_KONNECT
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