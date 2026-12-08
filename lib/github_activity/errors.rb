# frozen_string_literal: true

module GithubActivity
  # Raised when GitHub can't supply the activity (query errors, unknown user, HTTP failures).
  class FetchError < StandardError; end
end
