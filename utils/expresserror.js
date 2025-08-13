class EpressError extends Error{
    constructor(message,statusCode){
        super();
        this.message=message;
        this.statuscode=statusCode;
    }
}

module.exports=EpressError;
