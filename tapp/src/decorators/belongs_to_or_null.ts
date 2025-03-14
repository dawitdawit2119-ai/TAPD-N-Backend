import { TappContext } from '../data/models/tapp_context';
import { MiddlewareFn, UseMiddleware } from "type-graphql";

export default function BelongsToOrNull(uidPropertyName: string, trustListCanWatch: Boolean = false): PropertyDecorator {
  return UseMiddleware(<MiddlewareFn<TappContext>>(async ({ context, root }, next) => {
    if(!context?.auth) return null;

    if(trustListCanWatch){
      const trustList: string[] | undefined = root?.trustList;
      if(trustList?.includes(context.auth.uid) === true){
        return next();
      }
    }
    
    if(context.auth.uid === root[uidPropertyName]){
      return next();
    }else{
      return null;
    }
  }));
}