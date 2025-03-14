import { distanceTo } from "geolocation-utils";
import { FileRepository } from "./../files/data/repositories/file.repository";
import { ReportRepository } from "../report/data/repositories/report.repository";
import {
  Query,
  Args,
  FieldResolver,
  Arg,
  Root,
  Mutation,
  Ctx,
  ID,
  Authorized,
  Int,
} from "type-graphql";
//import assert = require("assert");  -- comment by dev/d01
import assert from "assert";
import { saveBase64File, saveFile } from "../../lib/google_cloud/storage_utils";
import { Comment } from "../comment/data/models/comment";
import { FileData } from "../../data/models/file_data";
import { GeolocatedPost, Post } from "./data/models/post";
import { GetPostArgs } from "./data/args/get_post_args";
import { GetNearbyPostArgs } from "./data/args/get_nearby_posts_args";
import { Report } from "../report/data/models/report";
import { GetReportArgs } from "./data/args/get_report_args";
import { User } from "../user/data/models/user";
import { GetCommentOptionalArgs } from "../comment/data/args/get_comment_optional_args";
import { NewPostInput } from "./data/inputs/new_post_input";
import { RemovePostArgs } from "./data/args/remove_post_args";
import { TogglePostReactionInput } from "./data/inputs/toggle_post_reaction_input";
import { SocialStandardContext } from "../../data/models/social_standard_context";
import { GeoPoint } from "./data/models/geo_point";
import { PostRepository } from "./data/repositories/post.repository";
import { ResolverService } from "@tsed/typegraphql";
import { UserRepository } from "../user/data/repositories/user.repository";
import { CommentRepository } from "../comment/data/repositories/comment.repository";

@ResolverService(Post)
export class PostResolver {
  constructor(
    private postRepository: PostRepository,
    private userRepository: UserRepository,
    private reportRepository: ReportRepository,
    private fileRepository: FileRepository,
    private commentRepository: CommentRepository
  ) {}

  @Authorized()
  @Query((returns) => [Post], { nullable: false })
  async posts(
    @Args((type) => GetPostArgs)
    { userId, first, last, take, skip }: GetPostArgs
  ) {
    assert(!last || !first, "Last y First no pueden enviarse a la vez");
    assert(
      !(last || first) || !(take || skip),
      "Last y First no pueden usarse con Take y Skip"
    );

    return this.postRepository.getAllPaginated(skip, take, userId);
  }

  @Authorized()
  @Query((returns) => [GeolocatedPost])
  async nearbyPosts(
    @Args((type) => GetNearbyPostArgs)
    { coordinates, radius, limit }: GetNearbyPostArgs,
    @Ctx() context: SocialStandardContext
  ) {
    const posts = await this.postRepository.near(
      new GeoPoint(coordinates.latitude, coordinates.longitude),
      radius,
      limit
    );

    const geoPosts: GeolocatedPost[] = posts.map((it) => ({
      ...it,
      coordinates: GeoPoint.fromGeoJSON(it.coordinates as any),
      distance: distanceTo(it.coordinates as any, coordinates),
    }));

    console.log(posts);

    const users = await this.userRepository.getVerified(context.auth.uid);

    for (const user of users) {
      const verifiedPosts = await this.postRepository.getAllPaginated(
        0,
        10,
        user.uid
      );

      geoPosts.push(
        ...verifiedPosts.map<GeolocatedPost>((it) => ({
          ...it,
          coordinates: GeoPoint.fromGeoJSON(it.coordinates as any),
          distance: 0,
        }))
      );
    }

    return geoPosts;
  }

  @Authorized()
  @FieldResolver((returns) => [Report])
  async reports(
    @Root() post: Post,
    @Args((type) => GetReportArgs) args: GetReportArgs
  ) {
    return this.reportRepository.getAllPaginated(
      args.skip,
      args.take,
      post.postId
    );
  }

  @FieldResolver((returns) => Int)
  async reportCount(@Root() post: Post): Promise<number> {
    return this.reportRepository.count({
      refId: post.postId,
    });
  }

  @Authorized()
  @FieldResolver((returns) => User)
  async userData(@Root() post: Post) {
    return this.userRepository.getWithoutValidation(post.userId);
  }

  @Authorized()
  @Query((returns) => Post, { nullable: false })
  async post(@Arg("postId", (type) => ID, { nullable: false }) postId: string) {
    return this.postRepository.get(postId);
  }

  @Authorized()
  @FieldResolver((returns) => [Comment])
  async comments(
    @Root() post: Post,
    @Args((type) => GetCommentOptionalArgs)
    { first, last, skip, take }: GetCommentOptionalArgs
  ) {
    return this.commentRepository.getAllPaginated(skip, take, post.postId);
  }

  @Authorized()
  @Mutation((returns) => Post)
  async sendPost(
    @Arg("data", (type) => NewPostInput)
    { content, contentBase64, ...data }: NewPostInput,
    @Ctx() context: SocialStandardContext
  ) {
    const post = await this.postRepository.create({
      ...data,
      User: {
        connect: {
          uid: context.auth.uid,
        },
      },
      coordinates: data.coordinates
        ? GeoPoint.toGeoJSON(
            new GeoPoint(data.coordinates.latitude, data.coordinates.longitude)
          )
        : undefined,
    });

    const contentUris = [];

    if (content) {
      for (const file of content) {
        contentUris.push(await saveFile(file, `posts/${post.postId}`));
      }
    }

    if (contentBase64) {
      for (const file of contentBase64) {
        contentUris.push(await saveBase64File(file, `posts/${post.postId}`));
      }
    }

    const fileData = await this.fileRepository.addMany(contentUris);

    return this.postRepository.update(post.postId, {
      contentIds: fileData.length > 0 ? fileData.map((it) => it.id) : undefined,
    });
  }

  @Authorized()
  @Mutation((returns) => Post)
  async endStream(
    @Arg("postId", (type) => String) postId: string,
    @Ctx() context: SocialStandardContext
  ) {
    const post = await this.postRepository.get(postId);

    assert(post.userId === context.auth.uid, "Unauthorized");
    assert(post.isStream, "Post is not a stream");

    return this.postRepository.update(postId, { isStreamLive: false });
  }

  @Authorized()
  @Mutation((returns) => Post)
  async removePost(
    @Arg("data", (type) => RemovePostArgs) { postId }: RemovePostArgs,
    @Ctx() context: SocialStandardContext
  ) {
    const post = await this.post(postId);

    assert(post.userId === context.auth.uid, "Unauthorized");

    return this.postRepository.delete(post.postId);
  }

  @Authorized()
  @Mutation((returns) => Boolean)
  async toggleLikePost(
    @Arg("data", (type) => TogglePostReactionInput)
    { userId, postId }: TogglePostReactionInput,
    @Ctx() context: SocialStandardContext
  ) {
    return !!this.postRepository.toggleLike(context.auth.uid, postId);
  }

  @Authorized()
  @Mutation((returns) => Boolean)
  async toggleDislikePost(
    @Arg("data", (type) => TogglePostReactionInput)
    { userId, postId }: TogglePostReactionInput,
    @Ctx() context: SocialStandardContext
  ) {
    return !!this.postRepository.toggleDislike(context.auth.uid, postId);
  }

  @Authorized()
  @FieldResolver((type) => FileData, { nullable: true })
  contentFirst(@Root() post: Post) {
    if (post.contentIds.length > 0) {
      return this.fileRepository.get(post.contentIds[0]);
    } else {
      return undefined;
    }
  }

  @FieldResolver((type) => [FileData], { nullable: true })
  content(@Root() post: Post) {
    return this.fileRepository.getAllIn(post.contentIds);
  }
}
