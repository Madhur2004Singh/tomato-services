import DataUriParser from "datauri/parser.js";
import path from 'path';


// It helps in creating the buffer that is then uploaded to cloud.
//Takes that Buffer and the file extension (e.g., .png) and turns it into a Base64 String.

const getBuffer= (file: any) => {
    const parser=new DataUriParser();

    const extName=path.extname(file.originalname).toString();

    return parser.format(extName,file.buffer);
    //It takes the extension and the raw binary buffer and stitches them together into one long Base64 encoded string.
}

export default getBuffer;