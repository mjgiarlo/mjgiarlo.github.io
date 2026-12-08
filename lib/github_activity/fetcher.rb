# frozen_string_literal: true

require "github_activity/errors"
require "github_activity/snapshot"

module GithubActivity
  # Fetches a week of a user's contributions and returns a Snapshot.
  class Fetcher
    # Repositories are ranked across all three categories, so each category
    # asks for GitHub's maximum; a week rarely touches more than a handful.
    QUERY = <<~GRAPHQL
      query($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            totalCommitContributions
            totalPullRequestContributions
            totalPullRequestReviewContributions
            contributionCalendar { weeks { contributionDays { date contributionCount } } }
            commitContributionsByRepository(maxRepositories: 100) {
              repository { nameWithOwner url isPrivate }
              contributions { totalCount }
            }
            pullRequestContributionsByRepository(maxRepositories: 100) {
              repository { nameWithOwner url isPrivate }
              contributions { totalCount }
            }
            pullRequestReviewContributionsByRepository(maxRepositories: 100) {
              repository { nameWithOwner url isPrivate }
              contributions { totalCount }
            }
          }
        }
      }
    GRAPHQL

    def initialize(client:, login:)
      @client = client
      @login = login
    end

    def call(today:)
      response = client.query(QUERY, variables(today))
      check!(response)
      Snapshot.from_response(response, today: today)
    end

    private

    attr_reader :client, :login

    def check!(response)
      errors = response["errors"]
      raise FetchError, "GitHub query failed: #{errors.map { |error| error['message'] }.join('; ')}" if errors&.any?
      raise FetchError, "No GitHub user named #{login}" if response.dig("data", "user").nil?
    end

    def variables(today)
      from = today - (Snapshot::DAYS - 1)
      { "login" => login, "from" => "#{from.iso8601}T00:00:00Z", "to" => "#{today.iso8601}T23:59:59Z" }
    end
  end
end
