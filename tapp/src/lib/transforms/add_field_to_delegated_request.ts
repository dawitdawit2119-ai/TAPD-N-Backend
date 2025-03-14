import { RequestTransform } from "@graphql-tools/delegate";
import {
  GraphQLSchema,
  TypeInfo,
  visit,
  visitWithTypeInfo,
  Kind,
  SelectionNode,
  FieldNode,
} from "graphql";
import { TappContext } from "../../data/models/tapp_context";

export function AddFieldToDelegatedRequest(
  schema: GraphQLSchema,
  typeName: string,
  fieldName: string
): RequestTransform<Record<string, any>, TappContext> {
  const typeInfo = new TypeInfo(schema);
  const transformFxn: RequestTransform<Record<string, any>, TappContext> = (
    originalRequest
  ) => {
    const doc = visit(
      originalRequest.document,
      visitWithTypeInfo(typeInfo, {
        [Kind.SELECTION_SET]: (node) => {
          const parentType = typeInfo.getParentType();
          if (parentType && parentType.name === typeName) {
            const selections: SelectionNode[] = [...node.selections];
            // IF the field name is missing for the typename, add it
            if (
              !selections.find((s) => (s as FieldNode).name.value === fieldName)
            ) {
              selections.push({
                kind: Kind.FIELD,
                name: { kind: Kind.NAME, value: fieldName },
              });
            }
            return { ...node, selections };
          }
          return node;
        },
      })
    );
    return { ...originalRequest, document: doc };
  };
  return transformFxn;
}
