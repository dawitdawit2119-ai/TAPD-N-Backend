import { GraphQLResolveInfo } from "graphql";
import { TappContext } from "../../../../data/models/tapp_context";
import { User } from "../../../../generated/graphql";
import { ILink } from "../../../../lib/links/data/models/i_link";
import { Link } from "../../../../lib/links/data/models/link.decorator";
import { UserRepository } from "../repositories/user.repository";

@Link("isRegionalAlly", User)
export class IsRegionalAllyLink extends ILink<User> {
  constructor(private userRepository: UserRepository) {
    super();
  }

  selectionSet: string = "{ uid }";

  async resolve(
    root: User,
    args: any,
    context: TappContext,
    info: GraphQLResolveInfo
  ) {
    return (await this.userRepository.get(root.uid)).isRegionalAlly;
  }
}
