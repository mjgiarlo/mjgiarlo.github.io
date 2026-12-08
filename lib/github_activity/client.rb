# frozen_string_literal: true

require "json"
require "net/http"
require "uri"
require "openssl"
require "github_activity/errors"

module GithubActivity
  # Posts GraphQL queries to the GitHub API. Read-only: the site only queries.
  class Client
    ENDPOINT = URI("https://api.github.com/graphql")
    TIMEOUT_SECONDS = 15
    NETWORK_ERRORS = [
      Net::OpenTimeout, Net::ReadTimeout, SocketError, IOError,
      Errno::ECONNREFUSED, Errno::ECONNRESET, Errno::EHOSTUNREACH, OpenSSL::SSL::SSLError
    ].freeze

    def initialize(token:)
      @token = token
    end

    def query(document, variables)
      response = post(JSON.generate("query" => document, "variables" => variables))
      raise FetchError, "GitHub API returned HTTP #{response.code}" unless response.is_a?(Net::HTTPSuccess)

      JSON.parse(response.body)
    rescue *NETWORK_ERRORS => e
      raise FetchError, "Could not reach the GitHub API: #{e.class}: #{e.message}"
    rescue JSON::ParserError => e
      raise FetchError, "GitHub API returned invalid JSON: #{e.message}"
    end

    private

    attr_reader :token

    def post(body)
      request = Net::HTTP::Post.new(ENDPOINT)
      request["Authorization"] = "Bearer #{token}"
      request["Content-Type"] = "application/json"
      request["User-Agent"] = "mike.giarlo.name github-activity"
      request.body = body
      Net::HTTP.start(ENDPOINT.host, ENDPOINT.port, use_ssl: true,
                                                    open_timeout: TIMEOUT_SECONDS, read_timeout: TIMEOUT_SECONDS) do |http|
        http.request(request)
      end
    end
  end
end
